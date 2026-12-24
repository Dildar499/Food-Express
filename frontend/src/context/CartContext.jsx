import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  addCartItem,
  clearCartApi,
  getCart,
  mergeCart,
  removeCartItem,
  updateCartItem,
} from '../services/api'
import {
  ensureGuestCartId,
  getGuestCartId,
  loadJSON,
  removeGuestCartId,
  saveJSON,
} from '../services/storage'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const CartContext = createContext(null)
const CART_KEY = 'foodexpress_cart'
const DELIVERY_FEE = 3.99
const TAX_RATE = 0.08
const MAX_QUANTITY = 99

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

const normalizeItems = (items) =>
  (Array.isArray(items) ? items : []).map((item) => ({
    id: item.id || item.menuItem || item.menuItemId,
    name: item.name,
    price: Number(item.price) || 0,
    image: item.image || '',
    quantity: Number(item.quantity) || 0,
    lineTotal: round2(Number(item.price || 0) * Number(item.quantity || 0)),
  }))

const calculateTotals = (items) => {
  const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0
  const tax = round2(subtotal * TAX_RATE)
  return { subtotal, deliveryFee, tax, total: round2(subtotal + deliveryFee + tax) }
}

export function CartProvider({ children }) {
  const { user, ready } = useAuth()
  const { showToast } = useToast()
  const authUserId = user?.id || user?._id || null

  const [items, setItems] = useState(() => normalizeItems(loadJSON(CART_KEY, [])))
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const itemsRef = useRef(items)
  const queueRef = useRef(Promise.resolve())
  const pendingRef = useRef(0)
  const prevUserIdRef = useRef(undefined)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const updateItems = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(itemsRef.current) : updater
    const normalized = normalizeItems(next)
    itemsRef.current = normalized
    setItems(normalized)
    saveJSON(CART_KEY, normalized)
    return normalized
  }, [])

  const enqueue = useCallback((task) => {
    const next = queueRef.current.then(task, task)
    queueRef.current = next.catch(() => {})
    return next
  }, [])

  const beginMutation = () => {
    pendingRef.current += 1
    setBusy(true)
  }

  const endMutation = () => {
    pendingRef.current = Math.max(0, pendingRef.current - 1)
    if (mountedRef.current) setBusy(pendingRef.current > 0)
  }

  const loadCart = useCallback(async () => {
    if (!mountedRef.current) return
    setLoading(true)
    setError('')
    try {
      ensureGuestCartId()
      const cart = await getCart()
      if (mountedRef.current) updateItems(cart.items)
    } catch (err) {
      // Keep cached items so a guest cart survives temporary API downtime.
      if (mountedRef.current) setError(err.message || 'Could not load your cart.')
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [updateItems])

  const mergeGuest = useCallback(
    async (guestId) => {
      if (!mountedRef.current) return
      setLoading(true)
      setError('')
      try {
        const cart = await mergeCart(guestId)
        // Rotate the guest id only after a successful merge; the server deletes
        // the old guest cart as part of the merge.
        removeGuestCartId()
        ensureGuestCartId()
        if (mountedRef.current) updateItems(cart.items)
      } catch (err) {
        const message = err.message || 'Could not merge your guest cart.'
        if (mountedRef.current) setError(message)
        showToast(message, { type: 'error' })
        await loadCart()
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    },
    [loadCart, showToast, updateItems],
  )

  useEffect(() => {
    if (!ready) return

    const previous = prevUserIdRef.current
    prevUserIdRef.current = authUserId

    if (previous === undefined) {
      loadCart()
      return
    }

    if (previous && !authUserId) {
      // Logout: the server cart stays with the user, start a fresh guest cart.
      updateItems([])
      removeGuestCartId()
      ensureGuestCartId()
      loadCart()
      return
    }

    if (!previous && authUserId) {
      const guestId = getGuestCartId()
      if (guestId) {
        mergeGuest(guestId)
      } else {
        ensureGuestCartId()
        loadCart()
      }
      return
    }

    if (previous !== authUserId) loadCart()
  }, [ready, authUserId, loadCart, mergeGuest, updateItems])

  const runMutation = useCallback(
    async (optimisticUpdater, apiCall) => {
      const snapshot = itemsRef.current
      updateItems(optimisticUpdater)
      beginMutation()
      try {
        const cart = await enqueue(apiCall)
        if (mountedRef.current) {
          updateItems(cart.items)
          setError('')
        }
        return true
      } catch (err) {
        if (mountedRef.current) {
          const message = err.message || 'Could not update your cart.'
          setError(message)
          showToast(message, { type: 'error' })
          try {
            const cart = await getCart()
            if (mountedRef.current) updateItems(cart.items)
          } catch {
            if (mountedRef.current) updateItems(snapshot)
          }
        }
        return false
      } finally {
        endMutation()
      }
    },
    [enqueue, showToast, updateItems],
  )

  const addToCart = useCallback(
    (product, quantity = 1) => {
      const menuItemId = product?.id || product?._id || product?.menuItemId || product?.menuItem
      const qty = Math.min(MAX_QUANTITY, Math.max(1, parseInt(quantity, 10) || 1))
      if (!menuItemId) return Promise.resolve(false)

      return runMutation(
        (prev) => {
          const existing = prev.find((item) => item.id === menuItemId)
          if (existing) {
            return prev.map((item) =>
              item.id === menuItemId
                ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + qty) }
                : item,
            )
          }
          return [
            ...prev,
            {
              id: menuItemId,
              name: product.name,
              price: Number(product.price) || 0,
              image: product.image || '',
              quantity: qty,
            },
          ]
        },
        () => addCartItem(menuItemId, qty),
      )
    },
    [runMutation],
  )

  const removeFromCart = useCallback(
    (id) =>
      runMutation(
        (prev) => prev.filter((item) => item.id !== id),
        () => removeCartItem(id),
      ),
    [runMutation],
  )

  const updateQuantity = useCallback(
    (id, quantity) => {
      const nextQty = parseInt(quantity, 10)
      if (Number.isNaN(nextQty)) return Promise.resolve(false)
      if (nextQty <= 0) return removeFromCart(id)

      const clamped = Math.min(MAX_QUANTITY, nextQty)
      return runMutation(
        (prev) =>
          prev.map((item) => (item.id === id ? { ...item, quantity: clamped } : item)),
        () => updateCartItem(id, clamped),
      )
    },
    [removeFromCart, runMutation],
  )

  const incrementItem = useCallback(
    (id) => {
      const current = itemsRef.current.find((item) => item.id === id)
      if (!current) return Promise.resolve(false)
      return updateQuantity(id, Math.min(MAX_QUANTITY, current.quantity + 1))
    },
    [updateQuantity],
  )

  const decrementItem = useCallback(
    (id) => {
      const current = itemsRef.current.find((item) => item.id === id)
      if (!current) return Promise.resolve(false)
      if (current.quantity <= 1) return removeFromCart(id)
      return updateQuantity(id, current.quantity - 1)
    },
    [removeFromCart, updateQuantity],
  )

  const clearCart = useCallback(
    () =>
      runMutation(
        () => [],
        () => clearCartApi(),
      ),
    [runMutation],
  )

  const cartCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items])
  const { subtotal, deliveryFee, tax, total } = useMemo(() => calculateTotals(items), [items])

  const value = useMemo(
    () => ({
      items,
      loading,
      busy,
      error,
      refresh: loadCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      incrementItem,
      decrementItem,
      clearCart,
      cartCount,
      subtotal,
      deliveryFee,
      tax,
      taxRate: TAX_RATE,
      total,
    }),
    [
      items,
      loading,
      busy,
      error,
      loadCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      incrementItem,
      decrementItem,
      clearCart,
      cartCount,
      subtotal,
      deliveryFee,
      tax,
      total,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within a CartProvider')
  return context
}

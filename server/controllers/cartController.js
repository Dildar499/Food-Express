import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import Cart from '../models/Cart.js'
import MenuItem from '../models/MenuItem.js'
import User from '../models/User.js'
import { sendSuccess } from '../utils/response.js'

const DELIVERY_FEE = 3.99
const TAX_RATE = 0.08
const MAX_QUANTITY = 99
export const GUEST_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const getGuestIdFromRequest = (req) => {
  const raw = req.header('x-guest-cart-id')
  if (raw === undefined || raw === '') return null
  const guestId = String(raw).trim()
  if (!GUEST_ID_REGEX.test(guestId)) {
    throw new ApiError(400, 'Invalid guest cart identifier')
  }
  return guestId
}

// Resolves the caller's own cart key. Authenticated users always take priority
// over a guest header so a stale guest id cannot access another cart.
const getCartKey = (req) => {
  if (req.user?._id) return { user: req.user._id }
  const guestId = getGuestIdFromRequest(req)
  if (!guestId) return null
  return { guestId }
}

const findOwnCart = (req) => {
  const key = getCartKey(req)
  if (!key) return Promise.resolve(null)
  return Cart.findOne(key)
}

const ensureOwnCart = async (req) => {
  const key = getCartKey(req)
  if (!key) {
    throw new ApiError(400, 'A valid session or guest cart identifier is required')
  }
  const existing = await Cart.findOne(key)
  if (existing) return existing
  return Cart.create({ ...key, items: [] })
}

const calculateTotals = (items) => {
  const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const deliveryFee = subtotal > 0 ? DELIVERY_FEE : 0
  const tax = round2(subtotal * TAX_RATE)
  return { subtotal, deliveryFee, tax, total: round2(subtotal + deliveryFee + tax) }
}

// Always rebuild item names, images and prices from the MenuItem collection,
// dropping unavailable or deleted items. Client-supplied prices are never used.
const syncCartWithMenu = async (cart) => {
  if (!cart?.items?.length) return false

  const ids = cart.items.map((item) => item.menuItem)
  const menuItems = await MenuItem.find({ _id: { $in: ids } })
  const byId = new Map(menuItems.map((item) => [String(item._id), item]))
  const merged = new Map()

  for (const item of cart.items) {
    const menuItem = byId.get(String(item.menuItem))
    if (!menuItem || !menuItem.isAvailable) continue

    const key = String(menuItem._id)
    const previous = merged.get(key)
    merged.set(key, {
      menuItem: menuItem._id,
      name: menuItem.name,
      price: round2(menuItem.price),
      image: menuItem.image || '',
      quantity: Math.min(MAX_QUANTITY, (previous?.quantity || 0) + Number(item.quantity)),
    })
  }

  const nextItems = Array.from(merged.values())
  const changed =
    nextItems.length !== cart.items.length ||
    nextItems.some((next, index) => {
      const prev = cart.items[index]
      return (
        String(prev.menuItem) !== String(next.menuItem) ||
        prev.name !== next.name ||
        Number(prev.price) !== next.price ||
        (prev.image || '') !== next.image ||
        Number(prev.quantity) !== next.quantity
      )
    })

  if (changed) {
    cart.items = nextItems
    await cart.save()
  }
  return changed
}

export const formatCart = (cart, { includeCustomer = false } = {}) => {
  const items = (cart?.items || []).map((item) => ({
    id: String(item.menuItem),
    menuItem: String(item.menuItem),
    name: item.name,
    price: round2(item.price),
    image: item.image || '',
    quantity: Number(item.quantity),
    lineTotal: round2(Number(item.price) * Number(item.quantity)),
  }))

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const totals = calculateTotals(items)

  return {
    id: cart?._id ? String(cart._id) : null,
    ...(includeCustomer
      ? {
          customer: cart?.user
            ? {
                id: String(cart.user._id || cart.user),
                name: cart.user.name || 'Unknown',
                email: cart.user.email || '',
                phone: cart.user.phone || '',
                isGuest: false,
              }
            : {
                name: 'Guest',
                email: '',
                phone: '',
                isGuest: true,
              },
        }
      : {}),
    items,
    itemCount,
    ...totals,
    updatedAt: cart?.updatedAt || null,
    createdAt: cart?.createdAt || null,
  }
}

const emptyCart = () => formatCart(null)

export const getCart = asyncHandler(async (req, res) => {
  const cart = await findOwnCart(req)
  if (cart) await syncCartWithMenu(cart)
  sendSuccess(res, { message: 'Cart fetched', data: formatCart(cart) })
})

export const addCartItem = asyncHandler(async (req, res) => {
  const { menuItemId, quantity = 1 } = req.body

  const menuItem = await MenuItem.findById(menuItemId)
  if (!menuItem) throw new ApiError(404, 'Menu item not found')
  if (!menuItem.isAvailable) throw new ApiError(400, `${menuItem.name} is currently unavailable`)

  const cart = await ensureOwnCart(req)
  const existing = cart.items.find((item) => String(item.menuItem) === String(menuItem._id))

  if (existing) {
    existing.quantity = Math.min(MAX_QUANTITY, Number(existing.quantity) + Number(quantity))
    existing.name = menuItem.name
    existing.price = round2(menuItem.price)
    existing.image = menuItem.image || ''
  } else {
    cart.items.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      price: round2(menuItem.price),
      image: menuItem.image || '',
      quantity: Number(quantity),
    })
  }

  await cart.save()
  await syncCartWithMenu(cart)
  sendSuccess(res, { message: 'Item added to cart', data: formatCart(cart) })
})

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body
  const cart = await findOwnCart(req)
  if (!cart) throw new ApiError(404, 'Cart item not found')

  const item = cart.items.find((entry) => String(entry.menuItem) === String(req.params.menuItemId))
  if (!item) throw new ApiError(404, 'Cart item not found')

  item.quantity = Number(quantity)
  await cart.save()
  await syncCartWithMenu(cart)
  sendSuccess(res, { message: 'Cart item updated', data: formatCart(cart) })
})

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await findOwnCart(req)
  if (!cart) {
    return sendSuccess(res, { message: 'Cart item removed', data: emptyCart() })
  }

  cart.items = cart.items.filter((entry) => String(entry.menuItem) !== String(req.params.menuItemId))
  await cart.save()
  await syncCartWithMenu(cart)
  sendSuccess(res, { message: 'Cart item removed', data: formatCart(cart) })
})

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await findOwnCart(req)
  if (cart) {
    cart.items = []
    await cart.save()
  }
  sendSuccess(res, { message: 'Cart cleared', data: emptyCart() })
})

// Merges the guest cart into the authenticated user's cart on login.
export const mergeGuestCart = asyncHandler(async (req, res) => {
  const guestId = req.body?.guestId || getGuestIdFromRequest(req)
  if (!guestId) {
    const current = await findOwnCart(req)
    if (current) await syncCartWithMenu(current)
    return sendSuccess(res, { message: 'Cart fetched', data: formatCart(current) })
  }
  if (!GUEST_ID_REGEX.test(String(guestId))) {
    throw new ApiError(400, 'Invalid guest cart identifier')
  }

  const [guestCart, userCart] = await Promise.all([
    Cart.findOne({ guestId: String(guestId) }),
    Cart.findOne({ user: req.user._id }),
  ])

  if (guestCart) await syncCartWithMenu(guestCart)

  if (!guestCart?.items?.length) {
    if (userCart) await syncCartWithMenu(userCart)
    if (guestCart) await guestCart.deleteOne()
    return sendSuccess(res, { message: 'Cart fetched', data: formatCart(userCart) })
  }

  const cart = userCart || (await Cart.create({ user: req.user._id, items: [] }))
  const existingByItem = new Map(cart.items.map((item) => [String(item.menuItem), item]))

  for (const item of guestCart.items) {
    const key = String(item.menuItem)
    const existing = existingByItem.get(key)
    if (existing) {
      existing.quantity = Math.min(MAX_QUANTITY, Number(existing.quantity) + Number(item.quantity))
    } else {
      cart.items.push({
        menuItem: item.menuItem,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
      })
      existingByItem.set(key, cart.items[cart.items.length - 1])
    }
  }

  await cart.save()
  await guestCart.deleteOne()
  await syncCartWithMenu(cart)
  sendSuccess(res, { message: 'Guest cart merged', data: formatCart(cart) })
})

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10))
  return { page, limit, skip: (page - 1) * limit }
}

// Owner/admin: list active carts with search and pagination.
export const getActiveCarts = asyncHandler(async (req, res) => {
  const { search } = req.query
  const { page, limit, skip } = parsePagination(req.query)
  const filter = { items: { $exists: true, $not: { $size: 0 } } }

  if (search && String(search).trim()) {
    const q = escapeRegex(String(search).trim())
    const matchingUsers = await User.find({
      $or: [{ name: { $regex: q, $options: 'i' } }, { email: { $regex: q, $options: 'i' } }],
    })
      .select('_id')
      .lean()

    filter.$or = [
      { user: { $in: matchingUsers.map((user) => user._id) } },
      { guestId: { $regex: q, $options: 'i' } },
      { 'items.name': { $regex: q, $options: 'i' } },
    ]
  }

  const [carts, total] = await Promise.all([
    Cart.find(filter)
      .populate('user', 'name email phone')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Cart.countDocuments(filter),
  ])

  await Promise.all(carts.map((cart) => syncCartWithMenu(cart)))

  const data = carts.map((cart) => ({
    ...formatCart(cart, { includeCustomer: true }),
    guestId: cart.user ? undefined : cart.guestId,
  }))

  sendSuccess(res, {
    message: 'Active carts fetched',
    data,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) || 1 },
  })
})

// Owner/admin: full detail of a single cart.
export const getCartDetails = asyncHandler(async (req, res) => {
  const cart = await Cart.findById(req.params.id).populate('user', 'name email phone')
  if (!cart) throw new ApiError(404, 'Cart not found')
  await syncCartWithMenu(cart)
  sendSuccess(res, {
    message: 'Cart details fetched',
    data: {
      ...formatCart(cart, { includeCustomer: true }),
      guestId: cart.user ? undefined : cart.guestId,
    },
  })
})

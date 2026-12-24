const canUseStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

export function loadJSON(key, fallback) {
  if (!canUseStorage()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  if (!canUseStorage()) return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function removeKey(key) {
  if (!canUseStorage()) return
  window.localStorage.removeItem(key)
}

const GUEST_CART_KEY = 'foodexpress_guest_cart_id'
const GUEST_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/

export function getGuestCartId() {
  if (!canUseStorage()) return null
  try {
    const id = window.localStorage.getItem(GUEST_CART_KEY)
    return id && GUEST_ID_PATTERN.test(id) ? id : null
  } catch {
    return null
  }
}

export function ensureGuestCartId() {
  const existing = getGuestCartId()
  if (existing) return existing
  if (!canUseStorage()) return null

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `guest${Date.now()}${Math.random().toString(36).slice(2, 12)}`

  window.localStorage.setItem(GUEST_CART_KEY, id)
  return id
}

export function removeGuestCartId() {
  removeKey(GUEST_CART_KEY)
}

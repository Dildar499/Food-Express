import http from './http'

const toId = (value) => value?._id || value?.id || value

const normalizeCategory = (cat) => {
  if (!cat) return null
  if (typeof cat === 'string') return { _id: cat, id: cat, name: cat, slug: cat.toLowerCase() }
  return { ...cat, id: cat._id || cat.id }
}

const normalizeMenuItem = (item) => {
  if (!item) return item
  const category = normalizeCategory(item.category)
  return {
    ...item,
    id: item._id || item.id,
    _id: item._id || item.id,
    category, // object
    categoryName: category?.name || '',
  }
}

const normalizeOrder = (order) => {
  if (!order) return order
  return {
    ...order,
    id: order._id || order.id,
    _id: order._id || order.id,
    orderId: order.orderNumber || order._id || order.id, // display id
  }
}

const normalizeCustomer = (c) => {
  if (!c) return c
  return { ...c, id: c._id || c.id || c.email }
}

// Auth
export async function register(payload) {
  const { data } = await http.post('/auth/register', payload)
  return data.data
}

export async function loginRequest(payload) {
  const { data } = await http.post('/auth/login', payload)
  return data.data // { user, token }
}

export async function logoutRequest() {
  const { data } = await http.post('/auth/logout')
  return data
}

export async function getMe() {
  const { data } = await http.get('/auth/me')
  return data.data?.user || null
}

export async function updateProfile(payload) {
  const { data } = await http.put('/auth/profile', payload)
  return data.data?.user || data.data
}

// Menu
export async function getMenuItems(params = {}) {
  // params can include { includeAll } for dashboard
  const query = {}
  if (params.search) query.search = params.search
  if (params.category && params.category !== 'All') query.category = params.category
  if (params.sort) query.sort = params.sort
  if (params.includeAll) query.limit = 100
  const { data } = await http.get('/menu', { params: query })
  const items = (data.data || []).map(normalizeMenuItem)
  return items
}

export async function getMenuItemById(id) {
  const { data } = await http.get(`/menu/${id}`)
  return normalizeMenuItem(data.data)
}

export async function createMenuItem(payload) {
  // payload may be plain object; send as JSON (image URL supported)
  const body = { ...payload }
  body.category = toId(payload.category)
  const { data } = await http.post('/menu', body)
  return normalizeMenuItem(data.data)
}

export async function updateMenuItem(id, payload) {
  const body = { ...payload }
  if (payload.category) body.category = toId(payload.category)
  const { data } = await http.put(`/menu/${id}`, body)
  return normalizeMenuItem(data.data)
}

export async function deleteMenuItem(id) {
  const { data } = await http.delete(`/menu/${id}`)
  return data
}

// Categories
export async function getCategories() {
  const { data } = await http.get('/categories')
  return (data.data || []).map((c) => ({ ...c, id: c._id || c.id }))
}

export async function createCategory(payload) {
  const { data } = await http.post('/categories', payload)
  return { ...data.data, id: data.data._id || data.data.id }
}

export async function updateCategory(id, payload) {
  const { data } = await http.put(`/categories/${id}`, payload)
  return { ...data.data, id: data.data._id || data.data.id }
}

export async function deleteCategory(id) {
  const { data } = await http.delete(`/categories/${id}`)
  return data
}

// Cart
const normalizeCart = (cart) => {
  if (!cart) {
    return {
      id: null,
      items: [],
      itemCount: 0,
      subtotal: 0,
      deliveryFee: 0,
      tax: 0,
      total: 0,
      updatedAt: null,
    }
  }
  const items = (cart.items || []).map((item) => ({
    id: item.menuItem || item.id,
    menuItemId: item.menuItem || item.id,
    name: item.name,
    price: Number(item.price) || 0,
    image: item.image || '',
    quantity: Number(item.quantity) || 0,
    lineTotal: item.lineTotal ?? Number(item.price || 0) * Number(item.quantity || 0),
  }))
  return {
    ...cart,
    id: cart.id || cart._id || null,
    items,
    itemCount: cart.itemCount ?? items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

export async function getCart() {
  const { data } = await http.get('/cart')
  return normalizeCart(data.data)
}

export async function addCartItem(menuItemId, quantity = 1) {
  const { data } = await http.post('/cart/items', { menuItemId, quantity })
  return normalizeCart(data.data)
}

export async function updateCartItem(menuItemId, quantity) {
  const { data } = await http.put(`/cart/items/${encodeURIComponent(menuItemId)}`, { quantity })
  return normalizeCart(data.data)
}

export async function removeCartItem(menuItemId) {
  const { data } = await http.delete(`/cart/items/${encodeURIComponent(menuItemId)}`)
  return normalizeCart(data.data)
}

export async function clearCartApi() {
  const { data } = await http.delete('/cart')
  return normalizeCart(data.data)
}

export async function mergeCart(guestId) {
  const { data } = await http.post('/cart/merge', { guestId })
  return normalizeCart(data.data)
}

// Admin carts
export async function getAdminCarts(params = {}) {
  const { data } = await http.get('/dashboard/carts', { params })
  return {
    items: (data.data || []).map(normalizeCart),
    meta: data.meta || { total: 0, page: 1, limit: 10, totalPages: 1 },
  }
}

export async function getAdminCartById(id) {
  const { data } = await http.get(`/dashboard/carts/${encodeURIComponent(id)}`)
  return normalizeCart(data.data)
}

// Orders
export async function createOrder(orderPayload) {
  // orderPayload from checkout: { customer, items:[{id/menuItemId,name,price,quantity,image}], paymentMethod, note }
  const payload = {
    customer: orderPayload.customer,
    paymentMethod: orderPayload.paymentMethod,
    note: orderPayload.note || '',
    items: (orderPayload.items || []).map((item) => ({
      menuItemId: item.menuItemId || item.id || item._id,
      quantity: item.quantity,
    })),
  }
  const { data } = await http.post('/orders', payload)
  return normalizeOrder(data.data)
}

export async function getOrders(params = {}) {
  // owner list
  const query = {}
  if (params.search) query.search = params.search
  if (params.status && params.status !== 'All') query.status = params.status
  const { data } = await http.get('/orders', { params: query })
  return (data.data || []).map(normalizeOrder)
}

export async function getMyOrders() {
  const { data } = await http.get('/orders/my')
  return (data.data || []).map(normalizeOrder)
}

export async function getOrderById(orderId) {
  // orderId could be Mongo _id or orderNumber
  if (!orderId) return null
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(orderId)
  try {
    if (isMongoId) {
      const { data } = await http.get(`/orders/my/${orderId}`)
      return normalizeOrder(data.data)
    }
    const { data } = await http.get(`/orders/track/${encodeURIComponent(orderId)}`)
    return normalizeOrder(data.data)
  } catch {
    // Fallback: try track endpoint (for orderNumber)
    try {
      const { data } = await http.get(`/orders/track/${encodeURIComponent(orderId)}`)
      return normalizeOrder(data.data)
    } catch {
      return null
    }
  }
}

export async function trackOrder(orderNumber) {
  const { data } = await http.get(`/orders/track/${encodeURIComponent(orderNumber)}`)
  return normalizeOrder(data.data)
}

export async function updateOrderStatus(orderId, status) {
  const { data } = await http.patch(`/orders/${orderId}/status`, { status })
  return normalizeOrder(data.data)
}

// Customers
export async function getCustomers(params = {}) {
  const { data } = await http.get('/customers', { params })
  return (data.data || []).map(normalizeCustomer)
}

// Contact
export async function submitContactMessage(payload) {
  const { data } = await http.post('/contact', payload)
  return data.data
}

// Dashboard
export async function getDashboardStats() {
  const { data } = await http.get('/dashboard/stats')
  const payload = data.data || {}
  return {
    ...payload,
    recentOrders: (payload.recentOrders || []).map(normalizeOrder),
  }
}

// Legacy helpers no longer used by API-backed flow, kept safe
export function getNextOrderId() {
  return `FE-${Date.now()}`
}

export async function saveMenuItems() { return [] }
export async function saveCategories() { return [] }
export async function saveOrders() { return [] }
export async function getSettings() { return {} }
export async function saveSettings(settings) { return settings }

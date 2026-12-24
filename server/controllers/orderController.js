import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import MenuItem from '../models/MenuItem.js'
import Order from '../models/Order.js'
import { sendSuccess } from '../utils/response.js'

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const generateOrderNumber = async () => {
  const last = await Order.findOne().sort({ createdAt: -1 }).select('orderNumber')
  let next = 1001
  if (last?.orderNumber) {
    const match = String(last.orderNumber).match(/(\d+)/)
    if (match) next = Number(match[1]) + 1
  }
  // ensure uniqueness in case of race
  let candidate = `FE-${next}`
  while (await Order.exists({ orderNumber: candidate })) {
    next += 1
    candidate = `FE-${next}`
  }
  return candidate
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, customer, paymentMethod, note } = req.body

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Order must contain at least one item')
  }

  // Validate and price items from DB (never trust client totals)
  const pricedItems = []
  for (const item of items) {
    const menuItemId = item.menuItemId || item.id
    const quantity = Number(item.quantity)
    if (!menuItemId || !Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(400, 'Each item must have a valid menuItemId and quantity')
    }

    const menuItem = await MenuItem.findById(menuItemId)
    if (!menuItem) {
      throw new ApiError(400, `Menu item not found: ${menuItemId}`)
    }
    if (!menuItem.isAvailable) {
      throw new ApiError(400, `${menuItem.name} is currently unavailable`)
    }

    pricedItems.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      price: round2(menuItem.price),
      quantity,
      image: menuItem.image,
    })
  }

  const subtotal = round2(pricedItems.reduce((sum, i) => sum + i.price * i.quantity, 0))
  const deliveryFee = subtotal > 0 ? 3.99 : 0
  const tax = round2(subtotal * 0.08)
  const total = round2(subtotal + deliveryFee + tax)
  const orderNumber = await generateOrderNumber()

  const order = await Order.create({
    orderNumber,
    user: req.user?._id || null,
    customer: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
    },
    items: pricedItems,
    paymentMethod: paymentMethod || 'Cash on Delivery',
    subtotal,
    deliveryFee,
    tax,
    total,
    note: note || '',
    status: 'Pending',
  })

  sendSuccess(res, {
    statusCode: 201,
    message: 'Order placed successfully',
    data: order,
  })
})

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  sendSuccess(res, { message: 'Your orders fetched', data: orders })
})

export const getMyOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) throw new ApiError(404, 'Order not found')

  const isOwner = req.user.role === 'owner' || req.user.role === 'admin'
  const isOwn = order.user && order.user.toString() === req.user._id.toString()
  if (!isOwner && !isOwn) {
    throw new ApiError(403, 'You do not have permission to view this order')
  }

  sendSuccess(res, { message: 'Order fetched', data: order })
})

export const trackOrderByNumber = asyncHandler(async (req, res) => {
  const orderNumber = String(req.params.orderNumber || '').trim()
  const order = await Order.findOne({
    orderNumber: { $regex: `^${escapeRegex(orderNumber)}$`, $options: 'i' },
  })
  if (!order) throw new ApiError(404, 'Order not found')
  sendSuccess(res, { message: 'Order fetched', data: order })
})

export const getAllOrders = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 50 } = req.query
  const filter = {}

  if (status && status !== 'All') {
    filter.status = status
  }

  if (search) {
    const q = String(search).trim()
    filter.$or = [
      { orderNumber: { $regex: q, $options: 'i' } },
      { 'customer.name': { $regex: q, $options: 'i' } },
      { 'customer.email': { $regex: q, $options: 'i' } },
      { 'customer.phone': { $regex: q, $options: 'i' } },
    ]
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
  const skip = (pageNum - 1) * limitNum

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum).populate('user', 'name email'),
    Order.countDocuments(filter),
  ])

  sendSuccess(res, {
    message: 'Orders fetched',
    data: orders,
    meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) || 1 },
  })
})

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  const allowed = ['Pending', 'Preparing', 'On the way', 'Delivered', 'Cancelled']
  if (!allowed.includes(status)) {
    throw new ApiError(400, 'Invalid order status')
  }

  const order = await Order.findById(req.params.id)
  if (!order) throw new ApiError(404, 'Order not found')

  order.status = status
  await order.save()

  sendSuccess(res, { message: 'Order status updated', data: order })
})

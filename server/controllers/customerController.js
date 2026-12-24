import asyncHandler from '../utils/asyncHandler.js'
import User from '../models/User.js'
import Order from '../models/Order.js'
import { sendSuccess } from '../utils/response.js'

export const getCustomers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 50 } = req.query

  const [registered, allOrders] = await Promise.all([
    User.find({ role: 'customer' }).select('-password').lean(),
    Order.find().lean(),
  ])

  // Build stats from every order, including guest checkouts where `user` is
  // null OR the field is missing in older documents.
  const guestMap = new Map()
  const statsByEmail = new Map()

  allOrders.forEach((order) => {
    const email = String(order.customer?.email || '').toLowerCase()
    if (!email) return

    const spent = Number(order.total) || 0
    const stats = statsByEmail.get(email) || { totalOrders: 0, totalSpent: 0, lastOrderAt: null }
    stats.totalOrders += 1
    stats.totalSpent += spent
    if (!stats.lastOrderAt || new Date(order.createdAt) > new Date(stats.lastOrderAt)) {
      stats.lastOrderAt = order.createdAt
    }
    statsByEmail.set(email, stats)

    if (order.user) return

    const existing = guestMap.get(email)
    if (!existing) {
      guestMap.set(email, {
        id: `guest-${email}`,
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone || '',
        address: order.customer.address || '',
        totalOrders: 1,
        totalSpent: spent,
        joinedAt: order.createdAt,
        lastOrderAt: order.createdAt,
        status: 'New',
        isGuest: true,
      })
      return
    }

    existing.totalOrders += 1
    existing.totalSpent += spent
    if (new Date(order.createdAt) > new Date(existing.lastOrderAt)) {
      existing.lastOrderAt = order.createdAt
      existing.name = order.customer.name
      existing.phone = order.customer.phone || existing.phone
      existing.address = order.customer.address || existing.address
    }
  })

  const registeredList = registered.map((user) => {
    const stats = statsByEmail.get(user.email.toLowerCase())
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || '',
      totalOrders: stats?.totalOrders || 0,
      totalSpent: Number((stats?.totalSpent || 0).toFixed(2)),
      joinedAt: user.createdAt,
      lastOrderAt: stats?.lastOrderAt || null,
      status: stats?.totalOrders ? 'Active' : 'New',
      isGuest: false,
    }
  })

  const registeredEmails = new Set(registeredList.map((customer) => customer.email.toLowerCase()))
  const guestList = [...guestMap.values()]
    .filter((customer) => !registeredEmails.has(customer.email.toLowerCase()))
    .map((customer) => ({ ...customer, totalSpent: Number(customer.totalSpent.toFixed(2)) }))

  let customers = [...registeredList, ...guestList]

  const query = String(search).trim().toLowerCase()
  if (query) {
    customers = customers.filter((customer) =>
      [customer.name, customer.email, customer.phone, customer.address].some((value) =>
        String(value || '').toLowerCase().includes(query),
      ),
    )
  }

  customers.sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt))

  const pageNumber = Math.max(1, parseInt(page, 10) || 1)
  const limitNumber = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
  const total = customers.length
  const skip = (pageNumber - 1) * limitNumber
  const paged = customers.slice(skip, skip + limitNumber)

  sendSuccess(res, {
    message: 'Customers fetched',
    data: paged,
    meta: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber) || 1,
    },
  })
})

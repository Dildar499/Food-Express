import asyncHandler from '../utils/asyncHandler.js'
import Order from '../models/Order.js'
import MenuItem from '../models/MenuItem.js'
import User from '../models/User.js'
import { sendSuccess } from '../utils/response.js'

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalOrders, revenueAgg, totalCustomers, totalMenuItems, recentOrders, statusAgg, topItemsAgg, salesAgg] =
    await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, revenue: { $sum: '$total' } } },
      ]),
      User.countDocuments({ role: 'customer' }),
      MenuItem.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(5),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            sold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { sold: -1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([
        {
          $match: {
            status: { $ne: 'Cancelled' },
            createdAt: { $gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            sales: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ])

  const revenue = round2(revenueAgg[0]?.revenue || 0)

  // Build 7-day series (fill missing days)
  const salesByDay = new Map(salesAgg.map((d) => [d._id, d]))
  const salesOverTime = []
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const entry = salesByDay.get(key)
    salesOverTime.push({
      date: key,
      name: label,
      sales: round2(entry?.sales || 0),
      orders: entry?.orders || 0,
    })
  }

  const ordersByStatus = statusAgg.map((s) => ({ name: s._id, value: s.count }))
  const topSellingItems = topItemsAgg.map((i) => ({ name: i._id, sold: i.sold, revenue: round2(i.revenue) }))

  sendSuccess(res, {
    message: 'Dashboard stats fetched',
    data: {
      stats: {
        totalOrders,
        revenue,
        totalCustomers,
        totalMenuItems,
      },
      salesOverTime,
      ordersByStatus,
      topSellingItems,
      recentOrders,
    },
  })
})

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getDashboardStats } from '../../services/api'
import { formatDate, formatPrice } from '../../utils/formatters'

const STATUS_COLORS = {
  Pending: '#d97706',
  Preparing: '#2563eb',
  'On the way': '#7c3aed',
  Delivered: '#16a34a',
  Cancelled: '#dc2626',
}

export default function Overview() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getDashboardStats()
      .then((res) => { if (mounted) setData(res) })
      .catch(() => { if (mounted) setData(null) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status" aria-label="Loading dashboard" />
        <p className="text-muted mt-3 mb-0">Loading dashboard...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon"><i className="bi bi-exclamation-triangle" /></div>
        <h4 className="fw-bold">Could not load dashboard stats</h4>
        <p className="text-muted mb-3">Make sure you are logged in as the owner and the API server is running.</p>
      </div>
    )
  }

  const stats = data.stats || {}
  const salesData = data.salesOverTime || []
  const topItems = data.topSellingItems || []
  const statusData = data.ordersByStatus || []
  const recentOrders = data.recentOrders || []

  return (
    <div>
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-muted mb-1 fw-semibold">Total Orders</p>
                <h3 className="fw-bold mb-1">{stats.totalOrders || 0}</h3>
                <span className="small text-success"><i className="bi bi-arrow-up-short" />Active store</span>
              </div>
              <div className="stat-icon orange"><i className="bi bi-receipt" /></div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-muted mb-1 fw-semibold">Revenue</p>
                <h3 className="fw-bold mb-1">{formatPrice(stats.revenue || 0)}</h3>
                <span className="small text-success"><i className="bi bi-arrow-up-short" />From completed orders</span>
              </div>
              <div className="stat-icon green"><i className="bi bi-currency-dollar" /></div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-muted mb-1 fw-semibold">Customers</p>
                <h3 className="fw-bold mb-1">{stats.totalCustomers || 0}</h3>
                <span className="small text-muted">Registered customers</span>
              </div>
              <div className="stat-icon blue"><i className="bi bi-people" /></div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="stat-card">
            <div className="d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-muted mb-1 fw-semibold">Menu Items</p>
                <h3 className="fw-bold mb-1">{stats.totalMenuItems || 0}</h3>
                <span className="small text-muted">On the menu</span>
              </div>
              <div className="stat-icon gold"><i className="bi bi-journal-richtext" /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-xl-8">
          <div className="dashboard-panel">
            <div className="mb-3">
              <h5 className="fw-bold mb-1">Sales Overview</h5>
              <p className="text-muted small mb-0">Revenue trend for the last 7 days</p>
            </div>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <LineChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip formatter={(value) => formatPrice(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="sales" name="Sales" stroke="#ff6b35" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="dashboard-panel">
            <div className="mb-3">
              <h5 className="fw-bold mb-1">Order Status</h5>
              <p className="text-muted small mb-0">Current order distribution</p>
            </div>
            <div style={{ width: '100%', height: 320 }}>
              {statusData.length === 0 ? (
                <div className="h-100 d-flex align-items-center justify-content-center text-muted">No order data yet.</div>
              ) : (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3}>
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#9ca3af'} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-7">
          <div className="dashboard-panel">
            <div className="d-flex justify-content-between align-items-center mb-3 gap-2 flex-wrap">
              <div>
                <h5 className="fw-bold mb-1">Recent Orders</h5>
                <p className="text-muted small mb-0">Latest customer orders</p>
              </div>
              <Link to="/dashboard/orders" className="btn btn-sm btn-outline-brand">View All</Link>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="fw-semibold">{order.orderNumber || order.id}</td>
                      <td>{order.customer?.name}</td>
                      <td className="text-muted">{formatDate(order.createdAt)}</td>
                      <td className="fw-semibold">{formatPrice(order.total)}</td>
                      <td>
                        <span className={`status-badge status-${String(order.status).toLowerCase().replace(/\s+/g, '-')}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recentOrders.length === 0 && (
                    <tr><td colSpan="5" className="text-center text-muted py-4">No orders yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-xl-5">
          <div className="dashboard-panel">
            <div className="mb-3">
              <h5 className="fw-bold mb-1">Top Selling Items</h5>
              <p className="text-muted small mb-0">Most ordered items</p>
            </div>
            <div style={{ width: '100%', height: 320 }}>
              {topItems.length === 0 ? (
                <div className="h-100 d-flex align-items-center justify-content-center text-muted">No sales data yet.</div>
              ) : (
                <ResponsiveContainer>
                  <BarChart data={topItems} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={110} stroke="#94a3b8" />
                    <Tooltip />
                    <Bar dataKey="sold" name="Units sold" fill="#ff8c42" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

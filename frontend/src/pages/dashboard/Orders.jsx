import { useEffect, useMemo, useState } from 'react'
import { getOrders, updateOrderStatus } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, formatPrice } from '../../utils/formatters'

const STATUSES = ['Pending', 'Preparing', 'On the way', 'Delivered', 'Cancelled']

export default function Orders() {
  const { showToast } = useToast()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const loadOrders = async () => {
    setLoading(true)
    try {
      const data = await getOrders()
      setOrders(Array.isArray(data) ? data : [])
    } catch (error) {
      showToast(error.message || 'Failed to load orders.', { type: 'error' })
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = search.toLowerCase().trim()
      const displayId = String(order.orderNumber || order.orderId || order.id || '').toLowerCase()
      const name = String(order.customer?.name || '').toLowerCase()
      const email = String(order.customer?.email || '').toLowerCase()
      const matchesSearch = !query || displayId.includes(query) || name.includes(query) || email.includes(query)
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [orders, search, statusFilter])

  const handleStatusChange = async (orderId, status) => {
    try {
      const updated = await updateOrderStatus(orderId, status)
      if (updated) {
        setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, ...updated, status: updated.status || status } : order)))
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, ...updated, status: updated.status || status }))
        }
        showToast(`Order ${updated.orderNumber || orderId} marked as "${status}".`, { type: 'info', title: 'Status updated' })
      }
    } catch (error) {
      showToast(error.message || 'Failed to update order status.', { type: 'error' })
    }
  }

  return (
    <div>
      <div className="dashboard-panel mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label className="form-label fw-semibold">Search orders</label>
            <div className="input-group">
              <span className="input-group-text bg-white"><i className="bi bi-search text-muted" /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by order ID, name, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-sm-6 col-md-4">
            <label className="form-label fw-semibold">Filter by status</label>
            <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <div className="col-sm-6 col-md-3">
            <button type="button" className="btn btn-outline-secondary w-100" onClick={() => { setSearch(''); setStatusFilter('All') }}>
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-3">
          <div>
            <h5 className="fw-bold mb-1">All Orders</h5>
            <p className="text-muted small mb-0">{filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''} found</p>
          </div>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={loadOrders}>
            <i className="bi bi-arrow-clockwise me-1" />Refresh
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status" aria-label="Loading orders" />
            <p className="text-muted mt-3 mb-0">Loading orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-receipt" /></div>
            <h5 className="fw-bold">No orders found</h5>
            <p className="text-muted mb-0">Try adjusting your search or filter.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const displayId = order.orderNumber || order.orderId || order.id
                  return (
                    <tr key={order.id}>
                      <td>
                        <div className="fw-semibold">{displayId}</div>
                        <div className="small text-muted">{order.paymentMethod}</div>
                      </td>
                      <td>
                        <div className="fw-semibold">{order.customer?.name || 'Unknown'}</div>
                        <div className="small text-muted">{order.customer?.email || '-'}</div>
                      </td>
                      <td className="text-muted small">{formatDateTime(order.createdAt)}</td>
                      <td>{(order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)}</td>
                      <td className="fw-semibold">{formatPrice(order.total)}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          style={{ minWidth: 140 }}
                          aria-label={`Update status for ${displayId}`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button type="button" className="btn btn-sm btn-outline-brand" onClick={() => setSelectedOrder(order)}>
                          View
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <>
          <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
              <div className="modal-content border-0 rounded-4">
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title fw-bold">Order {selectedOrder.orderNumber || selectedOrder.orderId || selectedOrder.id}</h5>
                    <p className="text-muted small mb-0">{formatDateTime(selectedOrder.createdAt)}</p>
                  </div>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => setSelectedOrder(null)} />
                </div>
                <div className="modal-body">
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 h-100">
                        <div className="small text-muted mb-1">Customer</div>
                        <div className="fw-semibold">{selectedOrder.customer?.name || 'Unknown'}</div>
                        <div className="small text-muted">{selectedOrder.customer?.email || '-'}</div>
                        <div className="small text-muted">{selectedOrder.customer?.phone || '-'}</div>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="p-3 bg-light rounded-3 h-100">
                        <div className="small text-muted mb-1">Delivery Address</div>
                        <div className="fw-semibold small">{selectedOrder.customer?.address || '-'}</div>
                        <div className="small text-muted mt-2">Payment: {selectedOrder.paymentMethod}</div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                    <h6 className="fw-bold mb-0">Items</h6>
                    <span className={`status-badge status-${String(selectedOrder.status).toLowerCase().replace(/\s+/g, '-')}`}>
                      {selectedOrder.status}
                    </span>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-sm align-middle">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Price</th>
                          <th>Qty</th>
                          <th className="text-end">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(selectedOrder.items || []).map((item, index) => (
                          <tr key={`${item.menuItem || item.id || index}-${index}`}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                {item.image && <img src={item.image} alt={item.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 8 }} />}
                                <span className="fw-semibold">{item.name}</span>
                              </div>
                            </td>
                            <td>{formatPrice(item.price)}</td>
                            <td>{item.quantity}</td>
                            <td className="text-end fw-semibold">{formatPrice(Number(item.price) * Number(item.quantity))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="border-top pt-3 mt-2" style={{ maxWidth: 320, marginLeft: 'auto' }}>
                    <div className="summary-row"><span>Subtotal</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                    <div className="summary-row"><span>Delivery</span><span>{formatPrice(selectedOrder.deliveryFee)}</span></div>
                    <div className="summary-row"><span>Tax</span><span>{formatPrice(selectedOrder.tax)}</span></div>
                    <div className="summary-row total"><span>Total</span><span className="text-brand">{formatPrice(selectedOrder.total)}</span></div>
                  </div>

                  {selectedOrder.note && (
                    <div className="alert alert-light border mt-3 mb-0">
                      <span className="fw-semibold">Note:</span> {selectedOrder.note}
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <div className="me-auto d-flex align-items-center gap-2">
                    <label className="small fw-semibold text-muted mb-0">Update status:</label>
                    <select
                      className="form-select form-select-sm"
                      style={{ width: 160 }}
                      value={selectedOrder.status}
                      onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    >
                      {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </div>
                  <button type="button" className="btn btn-secondary" onClick={() => setSelectedOrder(null)}>Close</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={() => setSelectedOrder(null)} />
        </>
      )}
    </div>
  )
}

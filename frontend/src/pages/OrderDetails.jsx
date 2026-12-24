import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import PageHero from '../components/common/PageHero'
import { getOrderById, getMyOrders } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDateTime, formatPrice } from '../utils/formatters'

const TRACK_STEPS = ['Pending', 'Preparing', 'On the way', 'Delivered']
const TRACKED_KEY = 'foodexpress_tracked_orders'

function getStepState(step, status) {
  if (status === 'Cancelled') return 'cancelled'
  const currentIndex = TRACK_STEPS.indexOf(status)
  const stepIndex = TRACK_STEPS.indexOf(step)
  if (currentIndex === -1) return ''
  if (stepIndex < currentIndex) return 'done'
  if (stepIndex === currentIndex) return 'active'
  return ''
}

const loadTrackedIds = () => {
  try {
    return JSON.parse(localStorage.getItem(TRACKED_KEY) || '[]')
  } catch {
    return []
  }
}

const saveTrackedId = (id) => {
  const ids = loadTrackedIds().filter((v) => v !== id)
  localStorage.setItem(TRACKED_KEY, JSON.stringify([id, ...ids].slice(0, 20)))
}

export default function OrderDetails() {
  const { orderId } = useParams()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [lookupId, setLookupId] = useState(orderId || '')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      setLoading(true)
      const found = []

      // Signed-in customers get their own orders.
      if (isAuthenticated) {
        try {
          const myOrders = await getMyOrders()
          found.push(...myOrders)
        } catch {
          // fall through to tracked orders
        }
      }

      // Public tracking for guest checkout / manually entered IDs.
      const ids = [...new Set([...(orderId ? [orderId] : []), ...loadTrackedIds()])]
      for (const id of ids) {
        if (found.some((o) => o.id === id || o.orderNumber === id || o.orderId === id)) continue
        try {
          const order = await getOrderById(id)
          if (order) {
            found.push(order)
            saveTrackedId(order.orderNumber || order.id)
          }
        } catch {
          // ignore individual lookup failures
        }
      }

      if (mounted) {
        setOrders(found)
        setLoading(false)
      }
    }

    load()
    return () => { mounted = false }
  }, [isAuthenticated, orderId])

  useEffect(() => {
    if (orderId) {
      setLookupId(orderId)
      const match = orders.find((o) => o.id === orderId || o.orderNumber === orderId || o.orderId === orderId)
      setNotFound(orders.length > 0 && !match && !loading)
    }
  }, [orderId, orders, loading])

  const selectedOrder = useMemo(() => {
    if (lookupId.trim()) {
      const q = lookupId.trim().toLowerCase()
      return (
        orders.find((o) => String(o.id).toLowerCase() === q) ||
        orders.find((o) => String(o.orderNumber || o.orderId || '').toLowerCase() === q) ||
        null
      )
    }
    return orders[0] || null
  }, [orders, lookupId])

  const placedOrderId = location.state?.placedOrderId

  return (
    <>
      <PageHero
        title="Order Details"
        subtitle="Track your orders and view their current status."
        breadcrumb="Order Details"
      />

      <section className="section-padding bg-white">
        <div className="container">
          {placedOrderId && (
            <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-check-circle-fill" />
              <div>
                <strong>Order placed successfully!</strong> Your order ID is <span className="fw-semibold">{placedOrderId}</span>.
              </div>
            </div>
          )}

          <div className="card-soft p-3 p-md-4 mb-4">
            <div className="row g-3 align-items-end">
              <div className="col-md-8">
                <label className="form-label fw-semibold">Find an order by ID</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. FE-1001"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <button type="button" className="btn btn-outline-secondary w-100" onClick={() => { setLookupId(''); setNotFound(false) }}>
                  Show All Loaded Orders
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status" aria-label="Loading orders" />
              <p className="text-muted mt-3 mb-0">Loading orders...</p>
            </div>
          ) : orders.length === 0 && notFound ? (
            <div className="empty-state">
              <div className="empty-state-icon"><i className="bi bi-search" /></div>
              <h4 className="fw-bold">Order not found</h4>
              <p className="text-muted mb-4">Check the order ID and try again.</p>
              <Link to="/menu" className="btn btn-brand">Start Ordering</Link>
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><i className="bi bi-receipt" /></div>
              <h4 className="fw-bold">No orders yet</h4>
              <p className="text-muted mb-4">When you place an order, it will appear here so you can track it.</p>
              <Link to="/menu" className="btn btn-brand">Start Ordering</Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h5 className="fw-bold mb-0">Your Orders</h5>
                  <span className="text-muted small">{orders.length} order{orders.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="d-flex flex-column gap-3">
                  {orders.map((order) => {
                    const displayId = order.orderNumber || order.orderId || order.id
                    const isActive = selectedOrder && (selectedOrder.id === order.id || (selectedOrder.orderNumber || selectedOrder.orderId) === displayId)
                    return (
                      <button
                        type="button"
                        key={order.id || displayId}
                        className={`text-start card-soft p-3 border ${isActive ? 'border-warning' : ''}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setLookupId(displayId)}
                      >
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <div>
                            <div className="fw-bold text-dark">{displayId}</div>
                            <div className="small text-muted">{formatDateTime(order.createdAt)}</div>
                          </div>
                          <span className={`status-badge status-${String(order.status).toLowerCase().replace(/\s+/g, '-')}`}>
                            {order.status}
                          </span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center small">
                          <span className="text-muted">{order.items?.length || 0} item{order.items?.length === 1 ? '' : 's'}</span>
                          <span className="fw-semibold text-dark">{formatPrice(order.total)}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="col-lg-7">
                {selectedOrder ? (
                  <div className="order-card">
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                      <div>
                        <p className="section-kicker mb-1">Selected Order</p>
                        <h4 className="fw-bold mb-1">{selectedOrder.orderNumber || selectedOrder.orderId || selectedOrder.id}</h4>
                        <p className="text-muted mb-0 small">Placed on {formatDateTime(selectedOrder.createdAt)}</p>
                      </div>
                      <span className={`status-badge status-${String(selectedOrder.status).toLowerCase().replace(/\s+/g, '-')}`}>
                        {selectedOrder.status}
                      </span>
                    </div>

                    {selectedOrder.status === 'Cancelled' ? (
                      <div className="alert alert-danger py-2 mb-3">
                        <i className="bi bi-x-circle me-2" />
                        This order was cancelled.
                      </div>
                    ) : (
                      <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h6 className="fw-bold mb-0">Order Status</h6>
                          <span className="small text-muted">{selectedOrder.status}</span>
                        </div>
                        <div className="status-tracker">
                          <div className="status-line">
                            <div
                              className="status-line-progress"
                              style={{ width: `${(Math.max(0, TRACK_STEPS.indexOf(selectedOrder.status)) / (TRACK_STEPS.length - 1)) * 100}%` }}
                            />
                          </div>
                          {TRACK_STEPS.map((step) => {
                            const state = getStepState(step, selectedOrder.status)
                            return (
                              <div key={step} className={`status-step ${state}`}>
                                <div className="status-dot">
                                  {state === 'done' ? <i className="bi bi-check-lg" /> : <i className="bi bi-circle-fill" style={{ fontSize: 8 }} />}
                                </div>
                                <div className="status-label">{step}</div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <div className="row g-3 mb-4">
                      <div className="col-sm-6">
                        <div className="p-3 bg-light rounded-3 h-100">
                          <div className="small text-muted mb-1">Customer</div>
                          <div className="fw-semibold">{selectedOrder.customer?.name}</div>
                          <div className="small text-muted">{selectedOrder.customer?.phone}</div>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="p-3 bg-light rounded-3 h-100">
                          <div className="small text-muted mb-1">Delivery Address</div>
                          <div className="fw-semibold small">{selectedOrder.customer?.address}</div>
                        </div>
                      </div>
                    </div>

                    <h6 className="fw-bold mb-3">Items</h6>
                    <div className="d-flex flex-column gap-3 mb-4">
                      {(selectedOrder.items || []).map((item, index) => (
                        <div key={`${item.menuItem || item.id}-${index}`} className="d-flex align-items-center justify-content-between gap-3">
                          <div className="d-flex align-items-center gap-3">
                            {item.image && <img src={item.image} alt={item.name} className="order-item-thumb" />}
                            <div>
                              <div className="fw-semibold">{item.name}</div>
                              <div className="small text-muted">Qty: {item.quantity} × {formatPrice(item.price)}</div>
                            </div>
                          </div>
                          <div className="fw-semibold">{formatPrice(item.price * item.quantity)}</div>
                        </div>
                      ))}
                    </div>

                    <div className="border-top pt-3">
                      <div className="summary-row"><span>Subtotal</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                      <div className="summary-row"><span>Delivery Fee</span><span>{formatPrice(selectedOrder.deliveryFee)}</span></div>
                      <div className="summary-row"><span>Tax</span><span>{formatPrice(selectedOrder.tax)}</span></div>
                      <div className="summary-row total"><span>Total</span><span className="text-brand">{formatPrice(selectedOrder.total)}</span></div>
                    </div>

                    <div className="mt-3 small text-muted">
                      <i className="bi bi-credit-card me-2" />Payment: {selectedOrder.paymentMethod}
                    </div>
                    {selectedOrder.note && (
                      <div className="mt-2 small text-muted">
                        <i className="bi bi-chat-left-text me-2" />Note: {selectedOrder.note}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-state-icon"><i className="bi bi-search" /></div>
                    <h5 className="fw-bold">Order not found</h5>
                    <p className="text-muted mb-0">Check the order ID and try again.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

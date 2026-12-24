import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageHero from '../components/common/PageHero'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { createOrder } from '../services/api'
import { formatPrice } from '../utils/formatters'
import { validateCheckout } from '../utils/validators'

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  note: '',
  paymentMethod: 'Cash on Delivery',
}

export default function Checkout() {
  const { items, loading, subtotal, deliveryFee, tax, total, clearCart } = useCart()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateCheckout(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return
    if (items.length === 0) {
      showToast('Your cart is empty. Add some items first.', { type: 'error', title: 'Cart is empty' })
      return
    }

    setPlacing(true)
    try {
      // Totals are intentionally NOT sent: the API validates prices from the database.
      const order = await createOrder({
        customer: {
          name: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: `${form.address.trim()}, ${form.city.trim()}`,
        },
        paymentMethod: form.paymentMethod,
        note: form.note.trim(),
        items,
      })

      await clearCart()
      const displayId = order.orderNumber || order.orderId || order.id
      showToast(`Order ${displayId} placed successfully!`, { title: 'Order placed' })
      navigate(`/order-details/${encodeURIComponent(displayId)}`, {
        state: { placedOrderId: displayId },
      })
    } catch (error) {
      showToast(error.message || 'Could not place your order. Please try again.', { type: 'error' })
    } finally {
      setPlacing(false)
    }
  }

  if (loading && items.length === 0) {
    return (
      <>
        <PageHero title="Checkout" subtitle="Complete your details to place your order." breadcrumb="Checkout" />
        <section className="section-padding bg-white">
          <div className="container text-center py-5">
            <div className="spinner-border text-warning" role="status" aria-label="Loading cart" />
            <p className="text-muted mt-3 mb-0">Loading your cart...</p>
          </div>
        </section>
      </>
    )
  }

  if (items.length === 0) {
    return (
      <>
        <PageHero title="Checkout" subtitle="Complete your details to place your order." breadcrumb="Checkout" />
        <section className="section-padding bg-white">
          <div className="container">
            <div className="empty-state">
              <div className="empty-state-icon"><i className="bi bi-bag" /></div>
              <h3 className="fw-bold">No items to checkout</h3>
              <p className="text-muted mb-4">Your cart is empty. Add some items before checking out.</p>
              <Link to="/menu" className="btn btn-brand">Go to Menu</Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHero
        title="Checkout"
        subtitle="Complete your details and place your order."
        breadcrumb="Checkout"
      />

      <section className="section-padding bg-white">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="card-soft p-4">
                <h4 className="fw-bold mb-4">Delivery Details</h4>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Full Name *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        placeholder="Your full name"
                      />
                      {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Email Address *</label>
                      <input
                        type="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Phone Number *</label>
                      <input
                        type="tel"
                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 000-0000"
                      />
                      {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">City *</label>
                      <input
                        type="text"
                        className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Your city"
                      />
                      {errors.city && <div className="invalid-feedback">{errors.city}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Delivery Address *</label>
                      <textarea
                        className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                        name="address"
                        rows="3"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="Street address, apartment, suite, etc."
                      />
                      {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Order Note (optional)</label>
                      <textarea
                        className="form-control"
                        name="note"
                        rows="2"
                        value={form.note}
                        onChange={handleChange}
                        placeholder="Any special instructions for your order?"
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold d-block">Payment Method *</label>
                      <div className="d-flex flex-column flex-sm-row gap-3">
                        {['Cash on Delivery', 'Card (Demo)'].map((method) => (
                          <label key={method} className={`border rounded-3 p-3 d-flex align-items-center gap-2 flex-fill ${form.paymentMethod === method ? 'border-warning bg-brand-soft' : ''}`} style={{ cursor: 'pointer' }}>
                            <input
                              type="radio"
                              className="form-check-input mt-0"
                              name="paymentMethod"
                              value={method}
                              checked={form.paymentMethod === method}
                              onChange={handleChange}
                            />
                            <span>
                              <i className={`bi ${method === 'Cash on Delivery' ? 'bi-cash-coin' : 'bi-credit-card'} me-2 text-brand`} />
                              {method}
                            </span>
                          </label>
                        ))}
                      </div>
                      {errors.paymentMethod && <div className="text-danger small mt-1">{errors.paymentMethod}</div>}
                    </div>
                  </div>

                  <div className="d-flex flex-column flex-sm-row gap-3 mt-4">
                    <Link to="/cart" className="btn btn-outline-secondary px-4">
                      <i className="bi bi-arrow-left me-2" />Back to Cart
                    </Link>
                    <button type="submit" className="btn btn-brand px-4" disabled={placing}>
                      {placing ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                          Placing Order...
                        </>
                      ) : (
                        <>
                          Place Order <i className="bi bi-check2-circle ms-2" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="summary-card">
                <h5 className="fw-bold mb-4">Order Summary</h5>
                <div className="mb-3">
                  {items.map((item) => (
                    <div key={item.id} className="d-flex align-items-center justify-content-between gap-3 mb-3">
                      <div className="d-flex align-items-center gap-3">
                        <img src={item.image} alt={item.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 10 }} />
                        <div>
                          <div className="fw-semibold small">{item.name}</div>
                          <div className="text-muted small">Qty: {item.quantity}</div>
                        </div>
                      </div>
                      <div className="fw-semibold">{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>
                <hr />
                <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <div className="summary-row"><span>Delivery Fee</span><span>{formatPrice(deliveryFee)}</span></div>
                <div className="summary-row"><span>Tax (8%)</span><span>{formatPrice(tax)}</span></div>
                <div className="summary-row total"><span>Total</span><span className="text-brand">{formatPrice(total)}</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

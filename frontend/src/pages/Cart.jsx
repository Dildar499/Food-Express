import { Link } from 'react-router-dom'
import PageHero from '../components/common/PageHero'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/formatters'

export default function Cart() {
  const {
    items,
    loading,
    busy,
    error,
    refresh,
    incrementItem,
    decrementItem,
    removeFromCart,
    subtotal,
    deliveryFee,
    tax,
    total,
    clearCart,
  } = useCart()

  return (
    <>
      <PageHero
        title="Your Cart"
        subtitle="Review your items before checkout."
        breadcrumb="Cart"
      />

      <section className="section-padding bg-white">
        <div className="container">
          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-exclamation-triangle-fill" />
              <span>{error}</span>
              <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={refresh}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status" aria-label="Loading cart" />
              <p className="text-muted mt-3 mb-0">Loading your cart...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <i className="bi bi-cart-x" />
              </div>
              <h3 className="fw-bold">Your cart is empty</h3>
              <p className="text-muted mb-4">Looks like you haven&apos;t added any delicious food yet.</p>
              <Link to="/menu" className="btn btn-brand">
                Browse Menu <i className="bi bi-arrow-right ms-2" />
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card-soft p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-3 flex-wrap">
                    <h4 className="fw-bold mb-0">Cart Items ({items.length})</h4>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={clearCart}
                      disabled={busy}
                    >
                      <i className="bi bi-trash me-1" /> Clear Cart
                    </button>
                  </div>

                  {items.map((item) => (
                    <div className="cart-item-row" key={item.id}>
                      <div className="row align-items-center g-3">
                        <div className="col-auto">
                          <img src={item.image} alt={item.name} className="cart-item-img" />
                        </div>
                        <div className="col">
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                              <h6 className="fw-bold mb-1">{item.name}</h6>
                              <p className="text-muted small mb-2">{formatPrice(item.price)} each</p>
                            </div>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => removeFromCart(item.id)}
                              disabled={busy}
                              aria-label={`Remove ${item.name}`}
                            >
                              <i className="bi bi-x-lg" />
                            </button>
                          </div>
                          <div className="d-flex justify-content-between align-items-center mt-3 gap-2 flex-wrap">
                            <div className="qty-control">
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() => decrementItem(item.id)}
                                disabled={busy}
                                aria-label={`Decrease ${item.name} quantity`}
                              >
                                -
                              </button>
                              <span className="qty-value">{item.quantity}</span>
                              <button
                                type="button"
                                className="qty-btn"
                                onClick={() => incrementItem(item.id)}
                                disabled={busy || item.quantity >= 99}
                                aria-label={`Increase ${item.name} quantity`}
                              >
                                +
                              </button>
                            </div>
                            <div className="fw-bold">{formatPrice(item.lineTotal)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3">
                  <Link to="/menu" className="btn btn-outline-brand">
                    <i className="bi bi-arrow-left me-2" />
                    Continue Shopping
                  </Link>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="summary-card">
                  <h5 className="fw-bold mb-4">Order Summary</h5>
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Delivery Fee</span>
                    <span>{formatPrice(deliveryFee)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Tax (8%)</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total</span>
                    <span className="text-brand">{formatPrice(total)}</span>
                  </div>
                  <Link to="/checkout" className="btn btn-brand w-100 mt-4">
                    Proceed to Checkout <i className="bi bi-arrow-right ms-2" />
                  </Link>
                  <p className="text-muted small text-center mt-3 mb-0">
                    <i className="bi bi-shield-check me-1" />
                    Secure checkout. No real payment is processed.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

import { useCallback, useEffect, useState } from 'react'
import { getAdminCartById, getAdminCarts } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatDateTime, formatPrice } from '../../utils/formatters'

const PAGE_SIZE = 10

export default function Carts() {
  const { showToast } = useToast()
  const [carts, setCarts] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCart, setSelectedCart] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadCarts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getAdminCarts({ search, page, limit: PAGE_SIZE })
      setCarts(result.items || [])
      setMeta(result.meta || { total: 0, page: 1, totalPages: 1 })
    } catch (err) {
      setError(err.message || 'Failed to load carts.')
      setCarts([])
      showToast(err.message || 'Failed to load carts.', { type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [page, search, showToast])

  useEffect(() => {
    let mounted = true
    const timer = window.setTimeout(() => {
      if (mounted) loadCarts()
    }, search ? 250 : 0)
    return () => {
      mounted = false
      window.clearTimeout(timer)
    }
  }, [loadCarts, search])

  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const openDetails = async (cartId) => {
    setSelectedCart({ loading: true })
    setDetailLoading(true)
    try {
      const cart = await getAdminCartById(cartId)
      setSelectedCart(cart)
    } catch (err) {
      showToast(err.message || 'Failed to load cart details.', { type: 'error' })
      setSelectedCart(null)
    } finally {
      setDetailLoading(false)
    }
  }

  const renderPagination = () => {
    const totalPages = Number(meta.totalPages) || 1
    if (totalPages <= 1) return null
    const pages = []
    for (let i = 1; i <= totalPages; i += 1) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i)
      else if (pages[pages.length - 1] !== '...') pages.push('...')
    }

    return (
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 mt-4">
        <p className="text-muted small mb-0">
          Page {meta.page} of {totalPages} &middot; {meta.total} active cart{meta.total === 1 ? '' : 's'}
        </p>
        <nav aria-label="Carts pagination">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${page <= 1 ? 'disabled' : ''}`}>
              <button type="button" className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
                Previous
              </button>
            </li>
            {pages.map((entry, index) =>
              entry === '...' ? (
                <li className="page-item disabled" key={`ellipsis-${index}`}>
                  <span className="page-link">...</span>
                </li>
              ) : (
                <li className={`page-item ${entry === page ? 'active' : ''}`} key={entry}>
                  <button type="button" className="page-link" onClick={() => setPage(entry)}>
                    {entry}
                  </button>
                </li>
              ),
            )}
            <li className={`page-item ${page >= totalPages ? 'disabled' : ''}`}>
              <button type="button" className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    )
  }

  return (
    <div>
      <div className="dashboard-panel mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label className="form-label fw-semibold">Search active carts</label>
            <div className="input-group">
              <span className="input-group-text bg-white"><i className="bi bi-search text-muted" /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Customer name, email, or item..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={() => { setSearch(''); setPage(1) }}
            >
              Reset Search
            </button>
          </div>
          <div className="col-md-3">
            <button type="button" className="btn btn-brand w-100" onClick={loadCarts} disabled={loading}>
              <i className="bi bi-arrow-clockwise me-1" />Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-3">
          <div>
            <h5 className="fw-bold mb-1">Active Carts</h5>
            <p className="text-muted small mb-0">Carts with at least one item, sorted by last update.</p>
          </div>
          <span className="badge-soft">{meta.total} total</span>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
            <i className="bi bi-exclamation-triangle-fill" />
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={loadCarts}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status" aria-label="Loading carts" />
            <p className="text-muted mt-3 mb-0">Loading active carts...</p>
          </div>
        ) : carts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-cart3" /></div>
            <h5 className="fw-bold">No active carts found</h5>
            <p className="text-muted mb-0">{search ? 'Try a different search term.' : 'Carts will appear here once customers add items.'}</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Quantities</th>
                    <th>Total</th>
                    <th>Last Updated</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {carts.map((cart) => {
                    const itemCount = (cart.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)
                    const preview = (cart.items || [])
                      .slice(0, 2)
                      .map((item) => `${item.name} ×${item.quantity}`)
                      .join(', ')

                    return (
                      <tr key={cart.id}>
                        <td>
                          <div className="fw-semibold">{cart.customer?.name || 'Guest'}</div>
                          <div className="small text-muted">
                            {cart.customer?.isGuest ? 'Guest checkout' : cart.customer?.email || '—'}
                          </div>
                        </td>
                        <td>
                          <div className="small fw-semibold">{(cart.items || []).length} item{(cart.items || []).length === 1 ? '' : 's'}</div>
                          <div className="small text-muted" style={{ maxWidth: 280 }}>
                            {preview}{(cart.items || []).length > 2 ? '...' : ''}
                          </div>
                        </td>
                        <td className="fw-semibold">{itemCount}</td>
                        <td className="fw-semibold">{formatPrice(cart.total)}</td>
                        <td className="text-muted small">{formatDateTime(cart.updatedAt)}</td>
                        <td>
                          <button type="button" className="btn btn-sm btn-outline-brand" onClick={() => openDetails(cart.id)}>
                            View
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </>
        )}
      </div>

      {selectedCart && (
        <>
          <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
              <div className="modal-content border-0 rounded-4">
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title fw-bold">Cart Details</h5>
                    <p className="text-muted small mb-0">
                      {selectedCart.customer?.isGuest ? 'Guest' : ''}
                      {selectedCart.customer?.isGuest && selectedCart.updatedAt ? ' · ' : ''}
                      Last updated {formatDateTime(selectedCart.updatedAt)}
                    </p>
                  </div>
                  <button type="button" className="btn-close" aria-label="Close" onClick={() => setSelectedCart(null)} />
                </div>
                <div className="modal-body">
                  {detailLoading || selectedCart.loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-warning" role="status" aria-label="Loading cart details" />
                      <p className="text-muted mt-3 mb-0">Loading cart details...</p>
                    </div>
                  ) : (
                    <>
                      <div className="p-3 bg-light rounded-3 mb-4">
                        <div className="small text-muted mb-1">Customer</div>
                        <div className="fw-semibold">{selectedCart.customer?.name || 'Guest'}</div>
                        <div className="small text-muted">
                          {selectedCart.customer?.isGuest
                            ? `Guest cart${selectedCart.guestId ? ` (${selectedCart.guestId})` : ''}`
                            : selectedCart.customer?.email || '—'}
                        </div>
                      </div>

                      <h6 className="fw-bold mb-3">Items ({(selectedCart.items || []).length})</h6>
                      <div className="table-responsive">
                        <table className="table table-sm align-middle">
                          <thead>
                            <tr>
                              <th>Item</th>
                              <th>Price</th>
                              <th>Qty</th>
                              <th className="text-end">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(selectedCart.items || []).map((item) => (
                              <tr key={item.id}>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    {item.image && (
                                      <img src={item.image} alt={item.name} className="dashboard-table-img" style={{ width: 40, height: 40 }} />
                                    )}
                                    <span className="fw-semibold">{item.name}</span>
                                  </div>
                                </td>
                                <td>{formatPrice(item.price)}</td>
                                <td>{item.quantity}</td>
                                <td className="text-end fw-semibold">{formatPrice(item.lineTotal)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="border-top pt-3 mt-2" style={{ maxWidth: 320, marginLeft: 'auto' }}>
                        <div className="summary-row"><span>Subtotal</span><span>{formatPrice(selectedCart.subtotal)}</span></div>
                        <div className="summary-row"><span>Delivery Fee</span><span>{formatPrice(selectedCart.deliveryFee)}</span></div>
                        <div className="summary-row"><span>Tax (8%)</span><span>{formatPrice(selectedCart.tax)}</span></div>
                        <div className="summary-row total"><span>Total</span><span className="text-brand">{formatPrice(selectedCart.total)}</span></div>
                      </div>
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setSelectedCart(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={() => setSelectedCart(null)} />
        </>
      )}
    </div>
  )
}

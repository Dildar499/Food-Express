import { useEffect, useMemo, useState } from 'react'
import { getCustomers } from '../../services/api'
import { formatDate, formatPrice } from '../../utils/formatters'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    let mounted = true
    getCustomers({ search: '' })
      .then((data) => { if (mounted) setCustomers(data) })
      .catch(() => { if (mounted) setCustomers([]) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return customers
    return customers.filter((c) =>
      [c.name, c.email, c.phone, c.address].some((v) => String(v || '').toLowerCase().includes(q)),
    )
  }, [customers, search])

  return (
    <div className="dashboard-panel">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h5 className="fw-bold mb-1">Customers</h5>
          <p className="text-muted small mb-0">View and search customers who have placed orders.</p>
        </div>
        <div style={{ minWidth: 280 }}>
          <label className="form-label fw-semibold">Search customers</label>
          <div className="input-group">
            <span className="input-group-text bg-white"><i className="bi bi-search text-muted" /></span>
            <input
              type="text"
              className="form-control"
              placeholder="Name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status" aria-label="Loading customers" />
          <p className="text-muted mt-3 mb-0">Loading customers...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><i className="bi bi-people" /></div>
          <h5 className="fw-bold">No customers found</h5>
          <p className="text-muted mb-0">{search ? 'Try a different search term.' : 'Customers will appear here after orders are placed.'}</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id || c._id || c.email}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <div className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0" style={{ width: 40, height: 40, background: '#fff3ee', color: '#ea580c' }}>
                        {(c.name || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="fw-semibold">{c.name}</div>
                        <div className="small text-muted">{c.address || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="small">{c.email}</div>
                    <div className="small text-muted">{c.phone || '—'}</div>
                  </td>
                  <td className="fw-semibold">{c.totalOrders || 0}</td>
                  <td className="fw-semibold">{formatPrice(c.totalSpent || 0)}</td>
                  <td className="text-muted small">{formatDate(c.joinedAt || c.createdAt)}</td>
                  <td>
                    <span className={`status-badge ${c.status === 'Active' ? 'status-delivered' : 'status-preparing'}`}>
                      {c.status || 'New'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

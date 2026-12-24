import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const titles = {
  '/dashboard': { title: 'Dashboard Overview', subtitle: 'Track your restaurant performance at a glance.' },
  '/dashboard/orders': { title: 'Orders', subtitle: 'Manage and update customer orders.' },
  '/dashboard/menu': { title: 'Menu Management', subtitle: 'Add, edit, and organize your menu items.' },
  '/dashboard/categories': { title: 'Categories', subtitle: 'Manage the food categories shown on your menu.' },
  '/dashboard/customers': { title: 'Customers', subtitle: 'View and search your customer base.' },
  '/dashboard/carts': { title: 'Carts', subtitle: 'Inspect active customer carts and their items.' },
  '/dashboard/settings': { title: 'Settings', subtitle: 'Update restaurant and owner profile information.' },
}

export default function Topbar({ onMenuToggle }) {
  const { user } = useAuth()
  const location = useLocation()
  const meta = titles[location.pathname] || { title: 'Dashboard', subtitle: 'Manage your FoodExpress restaurant.' }

  return (
    <header className="dashboard-topbar">
      <div className="d-flex align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-3">
          <button type="button" className="btn btn-outline-secondary d-lg-none" onClick={onMenuToggle} aria-label="Open sidebar">
            <i className="bi bi-list" />
          </button>
          <div>
            <h1 className="h4 mb-1 fw-bold text-dark">{meta.title}</h1>
            <p className="mb-0 text-muted small">{meta.subtitle}</p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="d-none d-md-block text-end">
            <div className="fw-semibold text-dark">{user?.name || 'Owner'}</div>
            <div className="small text-muted">{user?.email || 'owner@foodexpress.com'}</div>
          </div>
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold"
            style={{ width: 42, height: 42, background: '#fff3ee', color: '#ea580c' }}
            aria-label="Owner avatar"
          >
            {(user?.name || 'O').charAt(0)}
          </div>
        </div>
      </div>
    </header>
  )
}

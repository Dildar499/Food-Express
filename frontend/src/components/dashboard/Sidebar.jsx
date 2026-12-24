import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: 'bi-grid-1x2', end: true },
  { to: '/dashboard/orders', label: 'Orders', icon: 'bi-receipt' },
  { to: '/dashboard/menu', label: 'Menu Management', icon: 'bi-journal-richtext' },
  { to: '/dashboard/categories', label: 'Categories', icon: 'bi-tags' },
  { to: '/dashboard/customers', label: 'Customers', icon: 'bi-people' },
  { to: '/dashboard/carts', label: 'Carts', icon: 'bi-cart3' },
  { to: '/dashboard/settings', label: 'Settings', icon: 'bi-gear' },
]

export default function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <aside className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center">
          <span className="brand-mark">
            <i className="bi bi-fire" />
          </span>
          <div>
            <div className="brand-name" style={{ fontSize: '1.25rem' }}>
              Food<span>Express</span>
            </div>
            <small className="text-secondary">Owner Dashboard</small>
          </div>
        </div>
        <button type="button" className="btn btn-sm btn-outline-light d-lg-none" onClick={onClose} aria-label="Close sidebar">
          <i className="bi bi-x-lg" />
        </button>
      </div>

      <nav className="sidebar-nav">
        <p className="text-uppercase small px-3 mb-2 text-secondary fw-semibold">Main Menu</p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            onClick={onClose}
          >
            <i className={`bi ${item.icon}`} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/" className="sidebar-link mb-2" onClick={onClose}>
          <i className="bi bi-shop" />
          <span>Back to Website</span>
        </NavLink>
        <button type="button" className="sidebar-link w-100 border-0 bg-transparent text-start" onClick={onLogout}>
          <i className="bi bi-box-arrow-right" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

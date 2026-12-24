import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/menu', label: 'Menu' },
  { to: '/cart', label: 'Cart' },
  { to: '/contact', label: 'Contact' },
  { to: '/order-details', label: 'Order Details' },
]

export default function Navbar() {
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    const term = search.trim()
    navigate(term ? `/menu?search=${encodeURIComponent(term)}` : '/menu')
  }

  const closeMobileMenu = () => {
    const menu = document.getElementById('mainNavbar')
    if (menu && menu.classList.contains('show')) {
      const toggler = document.querySelector('.navbar-toggler')
      if (toggler) toggler.click()
    }
  }

  return (
    <nav className="navbar navbar-expand-lg site-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center" to="/" onClick={closeMobileMenu}>
          <span className="brand-mark">
            <i className="bi bi-fire" />
          </span>
          <span className="brand-name">
            Food<span>Express</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 align-items-lg-center">
            {navLinks.map((link) => (
              <li className="nav-item" key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <span>{link.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <form className="d-flex nav-search me-lg-3" role="search" onSubmit={handleSearch}>
            <input
              className="form-control"
              type="search"
              placeholder="Search dishes..."
              aria-label="Search menu"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn btn-brand" type="submit" aria-label="Search">
              <i className="bi bi-search" />
            </button>
          </form>

          <div className="d-flex nav-actions align-items-center mt-2 mt-lg-0">
            <Link
              to="/cart"
              className="cart-icon-link position-relative"
              aria-label={`View cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              title="View cart"
              onClick={closeMobileMenu}
            >
              <i className="bi bi-cart3" />
              {cartCount > 0 && (
                <span className="cart-badge">{cartCount}</span>
              )}
            </Link>
            <Link to="/menu" className="btn btn-brand" onClick={closeMobileMenu}>
              Order Now
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

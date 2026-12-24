import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-6 col-lg-4">
            <Link to="/" className="d-inline-flex align-items-center mb-3">
              <span className="brand-mark">
                <i className="bi bi-fire" />
              </span>
              <span className="brand-name">
                Food<span>Express</span>
              </span>
            </Link>
            <p className="mb-3 pe-lg-4">
              Delicious meals made with fresh ingredients and delivered to your door fast.
              From comfort classics to sweet treats, we bring flavor to every bite.
            </p>
            <div className="d-flex gap-2">
              <a href="https://www.facebook.com" className="social-link" aria-label="Facebook" target="_blank" rel="noreferrer">
                <i className="bi bi-facebook" />
              </a>
              <a href="https://www.instagram.com" className="social-link" aria-label="Instagram" target="_blank" rel="noreferrer">
                <i className="bi bi-instagram" />
              </a>
              <a href="https://www.x.com" className="social-link" aria-label="X" target="_blank" rel="noreferrer">
                <i className="bi bi-twitter-x" />
              </a>
              <a href="https://www.youtube.com" className="social-link" aria-label="YouTube" target="_blank" rel="noreferrer">
                <i className="bi bi-youtube" />
              </a>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h5 className="footer-title">Quick Links</h5>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/about" className="footer-link">About</Link>
            <Link to="/menu" className="footer-link">Menu</Link>
            <Link to="/cart" className="footer-link">Cart</Link>
            <Link to="/contact" className="footer-link">Contact</Link>
          </div>

          <div className="col-6 col-lg-2">
            <h5 className="footer-title">For Owners</h5>
            <Link to="/login" className="footer-link">Owner Login</Link>
            <Link to="/dashboard" className="footer-link">Dashboard</Link>
            <Link to="/order-details" className="footer-link">Order Tracking</Link>
            <Link to="/menu?category=Desserts" className="footer-link">Sweet Deals</Link>
          </div>

          <div className="col-12 col-lg-4">
            <h5 className="footer-title">Contact Us</h5>
            <ul className="list-unstyled footer-contact mb-0">
              <li>
                <i className="bi bi-geo-alt" />
                <span>123 Flavor Street, New York, NY 10001</span>
              </li>
              <li>
                <i className="bi bi-telephone" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li>
                <i className="bi bi-envelope" />
                <span>hello@foodexpress.com</span>
              </li>
              <li>
                <i className="bi bi-clock" />
                <span>Mon - Sun: 10:00 AM - 11:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <p className="mb-0">&copy; {new Date().getFullYear()} FoodExpress. All rights reserved.</p>
          <p className="mb-0">Made with fresh ingredients &amp; care.</p>
        </div>
      </div>
    </footer>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FoodCard from '../components/public/FoodCard'
import Rating from '../components/common/Rating'
import { getCategories, getMenuItems } from '../services/api'
import { testimonials } from '../data/testimonials'

const features = [
  {
    icon: 'bi-truck',
    title: 'Fast Delivery',
    description: 'Hot and fresh meals delivered to your doorstep quickly and reliably.',
  },
  {
    icon: 'bi-egg-fried',
    title: 'Fresh Ingredients',
    description: 'We use quality ingredients every day to make food you can feel good about.',
  },
  {
    icon: 'bi-phone',
    title: 'Easy Ordering',
    description: 'Browse, customize, and place your order in just a few simple steps.',
  },
  {
    icon: 'bi-heart',
    title: 'Made with Care',
    description: 'Every dish is prepared by our chefs with passion, hygiene, and attention.',
  },
]

export default function Home() {
  const [categories, setCategories] = useState([])
  const [menuItems, setMenuItems] = useState([])

  useEffect(() => {
    let mounted = true
    Promise.all([getCategories(), getMenuItems({ sort: 'featured' })])
      .then(([cats, items]) => {
        if (!mounted) return
        setCategories(cats)
        setMenuItems(items)
      })
      .catch(() => {
        // UI falls back to empty states gracefully
      })
    return () => { mounted = false }
  }, [])

  const popularItems = menuItems.filter((item) => item.isPopular || item.popular).slice(0, 4)

  return (
    <>
      {/* Hero */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <div className="hero-badge">
                <i className="bi bi-lightning-charge-fill text-warning" />
                Fast &amp; fresh, right to your door
              </div>
              <h1 className="hero-title">
                Delicious Food, <span className="highlight">Delivered Fast</span> to Your Doorstep
              </h1>
              <p className="hero-text">
                Craving something tasty? FoodExpress brings your favorite burgers, pizzas,
                chicken, and desserts from our kitchen to your table with speed and care.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/menu" className="btn btn-brand btn-lg">
                  Order Now <i className="bi bi-arrow-right ms-2" />
                </Link>
                <Link to="/about" className="btn btn-outline-brand btn-lg">
                  Learn More
                </Link>
              </div>
              <div className="hero-stats">
                <div>
                  <div className="hero-stat-value">10k+</div>
                  <div className="hero-stat-label">Happy Customers</div>
                </div>
                <div>
                  <div className="hero-stat-value">50+</div>
                  <div className="hero-stat-label">Menu Items</div>
                </div>
                <div>
                  <div className="hero-stat-value">30 min</div>
                  <div className="hero-stat-label">Avg. Delivery</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="hero-image-wrap">
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80&auto=format&fit=crop"
                  alt="Delicious food spread featuring burgers, pizza and sides"
                  className="hero-image"
                />
                <div className="hero-floating-card rating d-none d-md-flex">
                  <div className="floating-icon">
                    <i className="bi bi-star-fill" />
                  </div>
                  <div>
                    <div className="fw-bold text-dark">4.9 Rating</div>
                    <div className="small text-muted">Loved by foodies</div>
                  </div>
                </div>
                <div className="hero-floating-card delivery d-none d-md-flex">
                  <div className="floating-icon">
                    <i className="bi bi-bicycle" />
                  </div>
                  <div>
                    <div className="fw-bold text-dark">Free Delivery</div>
                    <div className="small text-muted">On your first order</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-padding bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-kicker">Categories</span>
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-subtitle mx-auto">
              Explore our menu by category and find exactly what you&apos;re craving.
            </p>
          </div>
          <div className="row g-4">
            {categories.slice(0, 4).map((category) => (
              <div className="col-6 col-md-3" key={category.id}>
                <Link to={`/menu?category=${encodeURIComponent(category.name)}`} className="text-decoration-none">
                  <div className="category-card">
                    <div className="category-icon">
                      <i className={`bi ${category.icon}`} />
                    </div>
                    <h5 className="fw-bold text-dark mb-1">{category.name}</h5>
                    <p className="text-muted small mb-0">{category.description}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Dishes */}
      <section className="section-padding" style={{ background: '#fffaf7' }}>
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
            <div>
              <span className="section-kicker">Popular Dishes</span>
              <h2 className="section-title mb-0">Our Most Loved Meals</h2>
              <p className="section-subtitle mt-2 mb-0">
                Hand-picked favorites that our customers keep coming back for.
              </p>
            </div>
            <Link to="/menu" className="btn btn-outline-brand align-self-start align-self-md-auto">
              View Full Menu <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>
          <div className="row g-4">
            {popularItems.map((item) => (
              <div className="col-12 col-sm-6 col-lg-3" key={item.id}>
                <FoodCard item={item} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section-padding bg-white">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-5">
              <span className="section-kicker">Why Choose Us</span>
              <h2 className="section-title">More Than Just Food Delivery</h2>
              <p className="section-subtitle mb-4">
                We&apos;re committed to making every meal memorable. From fresh ingredients to
                fast delivery, FoodExpress is built around quality and convenience.
              </p>
              <div className="d-flex align-items-center gap-3 mb-3">
                <img
                  src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80&auto=format&fit=crop"
                  alt="Restaurant kitchen team preparing food"
                  className="rounded-4 shadow-sm w-100"
                  style={{ maxHeight: 340, objectFit: 'cover' }}
                  loading="lazy"
                />
              </div>
            </div>
            <div className="col-lg-7">
              <div className="row g-4">
                {features.map((feature) => (
                  <div className="col-sm-6" key={feature.title}>
                    <div className="feature-box">
                      <div className="feature-icon">
                        <i className={`bi ${feature.icon}`} />
                      </div>
                      <h5 className="fw-bold mb-2">{feature.title}</h5>
                      <p className="text-muted mb-0">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section-padding" style={{ background: '#fffaf7' }}>
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-kicker">Testimonials</span>
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-subtitle mx-auto">
              Real feedback from people who love ordering with FoodExpress.
            </p>
          </div>
          <div className="row g-4">
            {testimonials.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.id}>
                <div className="testimonial-card">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <img src={item.avatar} alt={item.name} className="testimonial-avatar" loading="lazy" />
                    <div>
                      <h6 className="fw-bold mb-0">{item.name}</h6>
                      <small className="text-muted">{item.role}</small>
                    </div>
                  </div>
                  <div className="mb-3">
                    <Rating value={item.rating} />
                  </div>
                  <p className="text-muted mb-0">&ldquo;{item.quote}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-padding pt-0" style={{ background: '#fffaf7' }}>
        <div className="container">
          <div className="cta-banner">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="badge bg-white text-dark mb-3 px-3 py-2">Hungry? We&apos;ve got you.</span>
                <h2 className="display-6 fw-bold mb-3">Ready to taste something amazing?</h2>
                <p className="lead mb-0">
                  Order your favorite meals now and get them delivered fresh, fast, and full of flavor.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to="/menu" className="btn btn-light btn-lg px-4 fw-semibold">
                  Explore Menu <i className="bi bi-arrow-right ms-2" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

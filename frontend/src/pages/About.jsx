import { Link } from 'react-router-dom'
import PageHero from '../components/common/PageHero'

const stats = [
  { value: '10k+', label: 'Happy Customers' },
  { value: '50+', label: 'Menu Items' },
  { value: '15+', label: 'Expert Chefs' },
  { value: '4.9', label: 'Average Rating' },
]

const values = [
  { icon: 'bi-bullseye', title: 'Our Mission', description: 'To deliver delicious, high-quality food that brings people together, one meal at a time.' },
  { icon: 'bi-eye', title: 'Our Vision', description: 'To become the most loved local food destination, known for taste, speed, and care.' },
  { icon: 'bi-gem', title: 'Our Values', description: 'Freshness, honesty, and hospitality guide everything we cook and every order we deliver.' },
]

const team = [
  { name: 'Alex Morgan', role: 'Founder & Head Chef', image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600&q=80&auto=format&fit=crop&face' },
  { name: 'Sofia Patel', role: 'Kitchen Manager', image: 'https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=600&q=80&auto=format&fit=crop&face' },
  { name: 'Marcus Lee', role: 'Customer Experience Lead', image: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=600&q=80&auto=format&fit=crop&face' },
]

export default function About() {
  return (
    <>
      <PageHero
        title="About FoodExpress"
        subtitle="We’re passionate about great food, warm service, and fast delivery."
        breadcrumb="About"
      />

      <section className="section-padding bg-white">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6">
              <img
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80&auto=format&fit=crop"
                alt="Restaurant dishes beautifully plated"
                className="rounded-4 shadow-sm w-100"
                style={{ minHeight: 380, objectFit: 'cover' }}
              />
            </div>
            <div className="col-lg-6">
              <span className="section-kicker">Our Story</span>
              <h2 className="section-title">Good Food, Good Mood, Delivered.</h2>
              <p className="text-muted">
                FoodExpress started with a simple idea: everyone deserves delicious, freshly
                prepared food without the wait. What began as a small kitchen with a big passion
                has grown into a local favorite trusted by thousands of customers.
              </p>
              <p className="text-muted mb-4">
                Our chefs craft every dish using quality ingredients, bold flavors, and a lot of
                heart. Whether you&apos;re ordering a quick lunch, a family dinner, or a sweet treat,
                we make sure it arrives fresh, fast, and just the way you like it.
              </p>
              <div className="row g-3">
                {['Fresh ingredients daily', 'Fast & reliable delivery', 'Hygienic kitchen standards', 'Friendly customer support'].map((item) => (
                  <div className="col-sm-6" key={item}>
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-check-circle-fill text-brand" />
                      <span className="fw-semibold">{item}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5" style={{ background: '#fff7f3' }}>
        <div className="container">
          <div className="row g-4 text-center">
            {stats.map((stat) => (
              <div className="col-6 col-md-3" key={stat.label}>
                <div className="p-3">
                  <div className="display-6 fw-bold text-brand">{stat.value}</div>
                  <div className="text-muted fw-semibold">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-kicker">What Drives Us</span>
            <h2 className="section-title">Our Mission, Vision &amp; Values</h2>
          </div>
          <div className="row g-4">
            {values.map((item) => (
              <div className="col-md-4" key={item.title}>
                <div className="feature-box text-center h-100">
                  <div className="feature-icon mx-auto">
                    <i className={`bi ${item.icon}`} />
                  </div>
                  <h5 className="fw-bold mb-2">{item.title}</h5>
                  <p className="text-muted mb-0">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: '#fffaf7' }}>
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-kicker">Our Team</span>
            <h2 className="section-title">The People Behind the Flavor</h2>
            <p className="section-subtitle mx-auto">A dedicated team working every day to serve you better.</p>
          </div>
          <div className="row g-4 justify-content-center">
            {team.map((member) => (
              <div className="col-md-6 col-lg-4" key={member.name}>
                <div className="card-soft overflow-hidden h-100">
                  <img src={member.image} alt={member.name} style={{ height: 320, width: '100%', objectFit: 'cover' }} loading="lazy" />
                  <div className="p-4 text-center">
                    <h5 className="fw-bold mb-1">{member.name}</h5>
                    <p className="text-brand fw-semibold mb-0">{member.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container">
          <div className="cta-banner">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h2 className="fw-bold mb-2">Want to taste the FoodExpress difference?</h2>
                <p className="mb-0">Explore our menu and order your next favorite meal today.</p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to="/menu" className="btn btn-light btn-lg fw-semibold">Browse Menu</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

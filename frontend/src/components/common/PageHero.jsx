import { Link } from 'react-router-dom'

export default function PageHero({ title, subtitle, breadcrumb }) {
  return (
    <section className="page-hero">
      <div className="container">
        <p className="section-kicker mb-2">FoodExpress</p>
        <h1 className="section-title display-6 mb-2">{title}</h1>
        {subtitle && <p className="section-subtitle mb-3">{subtitle}</p>}
        {breadcrumb && (
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/" className="text-decoration-none text-brand">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                {breadcrumb}
              </li>
            </ol>
          </nav>
        )}
      </div>
    </section>
  )
}

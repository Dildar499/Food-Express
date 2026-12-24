import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="section-padding bg-white">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-7">
            <div className="empty-state py-5">
              <div className="display-1 fw-bold text-brand mb-2">404</div>
              <h1 className="h2 fw-bold mb-3">Page Not Found</h1>
              <p className="text-muted mb-4">
                Oops! The page you&apos;re looking for doesn&apos;t exist or may have been moved.
              </p>
              <div className="d-flex justify-content-center gap-3 flex-wrap">
                <Link to="/" className="btn btn-brand">
                  <i className="bi bi-house me-2" />Go Home
                </Link>
                <Link to="/menu" className="btn btn-outline-brand">
                  Browse Menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { validateLogin } from '../utils/validators'

export default function Login() {
  const { login, isAuthenticated, isOwner, ready, user, demoCredentials } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  const requestedFrom = location.state?.from?.pathname
  const from = requestedFrom && requestedFrom !== '/login' ? requestedFrom : '/dashboard'

  useEffect(() => {
    if (isAuthenticated && ready) {
      navigate(isOwner ? from : '/', { replace: true })
    }
  }, [isAuthenticated, isOwner, ready, from, navigate, user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    if (serverError) setServerError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateLogin(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSubmitting(true)
    const result = await login(form)
    setSubmitting(false)

    if (result.ok) {
      showToast('Welcome back! You are now logged in.', { title: 'Login successful' })
      navigate(from, { replace: true })
    } else {
      setServerError(result.error || 'Login failed.')
    }
  }

  const fillDemo = () => {
    setForm({ email: demoCredentials.email, password: demoCredentials.password })
    setErrors({})
    setServerError('')
  }

  return (
    <section className="auth-wrap">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-9 col-lg-6 col-xl-5">
            <div className="text-center mb-4">
              <Link to="/" className="d-inline-flex align-items-center text-decoration-none">
                <span className="brand-mark">
                  <i className="bi bi-fire" />
                </span>
                <span className="brand-name">
                  Food<span>Express</span>
                </span>
              </Link>
            </div>

            <div className="auth-card">
              <div className="text-center mb-4">
                <p className="section-kicker mb-2">Owner Access</p>
                <h1 className="h3 fw-bold mb-2">Sign in to Dashboard</h1>
                <p className="text-muted mb-0">Manage orders, menu items, and restaurant settings.</p>
              </div>

              <div className="demo-credentials mb-4">
                <div className="fw-semibold mb-2 text-dark">
                  <i className="bi bi-info-circle me-2 text-brand" />
                  Demo credentials
                </div>
                <div className="d-flex flex-column gap-1 text-muted">
                  <span><span className="fw-semibold text-dark">Email:</span> {demoCredentials.email}</span>
                  <span><span className="fw-semibold text-dark">Password:</span> {demoCredentials.password}</span>
                </div>
                <button type="button" className="btn btn-sm btn-outline-brand mt-3" onClick={fillDemo}>
                  Use demo credentials
                </button>
              </div>

              {serverError && (
                <div className="alert alert-danger py-2" role="alert">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email address</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="owner@example.com"
                    autoComplete="email"
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
                <div className="mb-4">
                  <label className="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    name="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>
                <button type="submit" className="btn btn-brand w-100" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <p className="text-center text-muted small mt-4 mb-0">
                <Link to="/" className="text-decoration-none">
                  <i className="bi bi-arrow-left me-1" /> Back to website
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

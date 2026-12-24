import { useState } from 'react'
import PageHero from '../components/common/PageHero'
import { useToast } from '../context/ToastContext'
import { submitContactMessage } from '../services/api'
import { validateContact } from '../utils/validators'

const initialForm = { name: '', email: '', subject: '', message: '' }

export default function Contact() {
  const { showToast } = useToast()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateContact(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSending(true)
    try {
      await submitContactMessage(form)
      setForm(initialForm)
      showToast('Your message has been sent. We will get back to you soon!', { title: 'Message sent' })
    } catch (error) {
      showToast(error.message || 'Could not send your message. Please try again.', { type: 'error' })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="Have a question or feedback? We'd love to hear from you."
        breadcrumb="Contact"
      />

      <section className="section-padding bg-white">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <span className="section-kicker">Get in Touch</span>
              <h2 className="section-title">Let's Talk</h2>
              <p className="text-muted mb-4">
                Reach out for orders, feedback, or any questions. Our team is here to help.
              </p>

              <div className="card-soft p-4">
                <div className="info-tile">
                  <div className="info-tile-icon"><i className="bi bi-geo-alt" /></div>
                  <div>
                    <h6 className="fw-bold mb-1">Our Address</h6>
                    <p className="text-muted mb-0">123 Flavor Street, New York, NY 10001</p>
                  </div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-icon"><i className="bi bi-telephone" /></div>
                  <div>
                    <h6 className="fw-bold mb-1">Phone</h6>
                    <p className="text-muted mb-0">+1 (555) 123-4567</p>
                  </div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-icon"><i className="bi bi-envelope" /></div>
                  <div>
                    <h6 className="fw-bold mb-1">Email</h6>
                    <p className="text-muted mb-0">hello@foodexpress.com</p>
                  </div>
                </div>
                <div className="info-tile">
                  <div className="info-tile-icon"><i className="bi bi-clock" /></div>
                  <div>
                    <h6 className="fw-bold mb-1">Opening Hours</h6>
                    <p className="text-muted mb-0">Mon - Sun: 10:00 AM - 11:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card-soft p-4 p-md-5">
                <h4 className="fw-bold mb-1">Send Us a Message</h4>
                <p className="text-muted mb-4">Fill out the form and we&apos;ll respond as soon as possible.</p>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Your Name *</label>
                      <input
                        type="text"
                        name="name"
                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                        value={form.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                      />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Subject *</label>
                      <input
                        type="text"
                        name="subject"
                        className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                        value={form.subject}
                        onChange={handleChange}
                        placeholder="How can we help?"
                      />
                      {errors.subject && <div className="invalid-feedback">{errors.subject}</div>}
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">Message *</label>
                      <textarea
                        name="message"
                        rows="5"
                        className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                        value={form.message}
                        onChange={handleChange}
                        placeholder="Write your message here..."
                      />
                      {errors.message && <div className="invalid-feedback">{errors.message}</div>}
                    </div>
                    <div className="col-12">
                      <button type="submit" className="btn btn-brand px-4" disabled={sending}>
                        {sending ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                            Sending...
                          </>
                        ) : (
                          <>
                            Send Message <i className="bi bi-send ms-2" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <span className="section-kicker">Find Us</span>
                <h3 className="fw-bold mb-0">Our Location</h3>
              </div>
              <span className="text-muted small"><i className="bi bi-info-circle me-1" />Map placeholder (connect Google Maps API later)</span>
            </div>
            <div className="map-placeholder">
              <div className="text-center p-4">
                <i className="bi bi-map fs-1 text-brand d-block mb-2" />
                <div className="fw-semibold">123 Flavor Street, New York, NY 10001</div>
                <div className="small text-muted">Map embed will appear here</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

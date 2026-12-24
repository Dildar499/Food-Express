import { useEffect, useState } from 'react'
import { getMe, updateProfile } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { loadJSON, saveJSON } from '../../services/storage'
import { validateSettings } from '../../utils/validators'

const SETTINGS_KEY = 'foodexpress_settings'

const defaultSettings = {
  restaurantName: 'FoodExpress',
  tagline: 'Delicious food, delivered fast.',
  email: 'hello@foodexpress.com',
  phone: '+1 (555) 123-4567',
  address: '123 Flavor Street, New York, NY 10001',
  openingHours: 'Mon - Sun: 10:00 AM - 11:00 PM',
  deliveryFee: '3.99',
  taxRate: '8',
  ownerName: 'Alex Morgan',
  ownerEmail: 'owner@foodexpress.com',
}

export default function Settings() {
  const { user, setUser } = useAuth()
  const { showToast } = useToast()
  const [form, setForm] = useState(() => ({ ...defaultSettings, ...loadJSON(SETTINGS_KEY, {}) }))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Prefill owner fields from auth/session
    if (user) {
      setForm((prev) => ({
        ...prev,
        ownerName: user.name || prev.ownerName,
        ownerEmail: user.email || prev.ownerEmail,
      }))
    }
  }, [user])

  useEffect(() => {
    // Refresh from API profile when available
    getMe().then((me) => {
      if (me) {
        setForm((prev) => ({ ...prev, ownerName: me.name || prev.ownerName, ownerEmail: me.email || prev.ownerEmail, phone: prev.phone || me.phone || prev.phone }))
      }
    }).catch(() => {})
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validateSettings(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return

    setSaving(true)
    try {
      // Update owner profile via API
      const updated = await updateProfile({ name: form.ownerName, phone: form.phone, address: form.address })
      if (updated && setUser) {
        setUser((prev) => ({ ...(prev || {}), ...updated }))
      }
      // Persist restaurant settings locally (no backend settings endpoint in this version)
      saveJSON(SETTINGS_KEY, form)
      showToast('Settings saved successfully.')
    } catch (err) {
      // Still save local settings even if profile API fails
      saveJSON(SETTINGS_KEY, form)
      showToast(err.message || 'Profile update failed, but local settings were saved.', { type: 'info', title: 'Saved partially' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="row g-4">
      <div className="col-xl-8">
        <div className="dashboard-panel">
          <div className="mb-4">
            <h5 className="fw-bold mb-1">Restaurant Settings</h5>
            <p className="text-muted small mb-0">Update your restaurant information and owner profile.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <h6 className="fw-bold text-dark mb-3">Restaurant Information</h6>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Restaurant Name *</label>
                <input name="restaurantName" className={`form-control ${errors.restaurantName ? 'is-invalid' : ''}`} value={form.restaurantName} onChange={handleChange} />
                {errors.restaurantName && <div className="invalid-feedback">{errors.restaurantName}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Tagline</label>
                <input name="tagline" className="form-control" value={form.tagline} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Contact Email *</label>
                <input name="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={handleChange} />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Contact Phone *</label>
                <input name="phone" className={`form-control ${errors.phone ? 'is-invalid' : ''}`} value={form.phone} onChange={handleChange} />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Address *</label>
                <input name="address" className={`form-control ${errors.address ? 'is-invalid' : ''}`} value={form.address} onChange={handleChange} />
                {errors.address && <div className="invalid-feedback">{errors.address}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Opening Hours</label>
                <input name="openingHours" className="form-control" value={form.openingHours} onChange={handleChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Delivery Fee ($)</label>
                <input name="deliveryFee" type="number" step="0.01" min="0" className="form-control" value={form.deliveryFee} onChange={handleChange} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Tax Rate (%)</label>
                <input name="taxRate" type="number" step="0.1" min="0" className="form-control" value={form.taxRate} onChange={handleChange} />
              </div>
            </div>

            <hr className="my-4" />

            <h6 className="fw-bold text-dark mb-3">Owner Profile</h6>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Owner Name *</label>
                <input name="ownerName" className={`form-control ${errors.ownerName ? 'is-invalid' : ''}`} value={form.ownerName} onChange={handleChange} />
                {errors.ownerName && <div className="invalid-feedback">{errors.ownerName}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Owner Email</label>
                <input name="ownerEmail" type="email" className="form-control" value={form.ownerEmail} onChange={handleChange} disabled />
                <div className="form-text">Login email is managed by the account.</div>
              </div>
            </div>

            <div className="mt-4">
              <button type="submit" className="btn btn-brand px-4" disabled={saving}>
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="col-xl-4">
        <div className="dashboard-panel">
          <h6 className="fw-bold mb-3">Account Summary</h6>
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold" style={{ width: 56, height: 56, background: '#fff3ee', color: '#ea580c', fontSize: '1.25rem' }}>
              {(form.ownerName || 'O').charAt(0)}
            </div>
            <div>
              <div className="fw-bold">{form.ownerName}</div>
              <div className="small text-muted">{form.ownerEmail}</div>
              <span className="badge bg-light text-dark border mt-1">Owner</span>
            </div>
          </div>
          <div className="small text-muted">
            <div className="d-flex justify-content-between py-2 border-bottom"><span>Restaurant</span><span className="fw-semibold text-dark">{form.restaurantName}</span></div>
            <div className="d-flex justify-content-between py-2 border-bottom"><span>Delivery Fee</span><span className="fw-semibold text-dark">${Number(form.deliveryFee || 0).toFixed(2)}</span></div>
            <div className="d-flex justify-content-between py-2 border-bottom"><span>Tax Rate</span><span className="fw-semibold text-dark">{form.taxRate}%</span></div>
            <div className="d-flex justify-content-between py-2"><span>Status</span><span className="text-success fw-semibold">Active</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

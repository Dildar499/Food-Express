import { useEffect, useState } from 'react'
import { createCategory, deleteCategory, getCategories, updateCategory } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { validateCategory } from '../../utils/validators'

const emptyForm = { name: '', description: '', icon: 'bi-tag' }

export default function Categories() {
  const { showToast } = useToast()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setCategories(await getCategories())
    } catch (err) {
      showToast(err.message || 'Failed to load categories.', { type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditing(null); setForm(emptyForm); setErrors({}); setShowModal(true) }
  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name || '', description: cat.description || '', icon: cat.icon || 'bi-tag' }); setErrors({}); setShowModal(true) }
  const closeModal = () => { if (!saving) setShowModal(false) }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const v = validateCategory(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSaving(true)
    try {
      if (editing) {
        const updated = await updateCategory(editing._id || editing.id, form)
        setCategories((prev) => prev.map((c) => ((c._id || c.id) === (updated._id || updated.id) ? updated : c)))
        showToast('Category updated successfully.')
      } else {
        const created = await createCategory(form)
        setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
        showToast('Category added successfully.')
      }
      setShowModal(false)
    } catch (err) {
      showToast(err.message || 'Failed to save category.', { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return
    try {
      await deleteCategory(cat._id || cat.id)
      setCategories((prev) => prev.filter((c) => (c._id || c.id) !== (cat._id || cat.id)))
      showToast('Category deleted.', { type: 'info', title: 'Deleted' })
    } catch (err) {
      showToast(err.message || 'Failed to delete category.', { type: 'error' })
    }
  }

  return (
    <div>
      <div className="dashboard-panel">
        <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-4">
          <div>
            <h5 className="fw-bold mb-1">Categories</h5>
            <p className="text-muted small mb-0">Organize your menu into categories.</p>
          </div>
          <button type="button" className="btn btn-brand" onClick={openAdd}>
            <i className="bi bi-plus-lg me-2" />Add Category
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-warning" role="status" /><p className="text-muted mt-3 mb-0">Loading categories...</p></div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-tags" /></div>
            <h5 className="fw-bold">No categories yet</h5>
            <p className="text-muted mb-3">Create categories to organize your menu.</p>
            <button type="button" className="btn btn-brand" onClick={openAdd}>Add Category</button>
          </div>
        ) : (
          <div className="row g-4">
            {categories.map((cat) => (
              <div className="col-md-6 col-xl-4" key={cat._id || cat.id}>
                <div className="card-soft p-4 h-100">
                  <div className="d-flex align-items-start justify-content-between gap-3">
                    <div className="d-flex align-items-start gap-3">
                      <div className="feature-icon mb-0" style={{ width: 52, height: 52, fontSize: '1.25rem' }}>
                        <i className={`bi ${cat.icon || 'bi-tag'}`} />
                      </div>
                      <div>
                        <h5 className="fw-bold mb-1">{cat.name}</h5>
                        <p className="text-muted small mb-0">{cat.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-4">
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(cat)}>
                      <i className="bi bi-pencil me-1" />Edit
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(cat)}>
                      <i className="bi bi-trash me-1" />Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <>
          <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 rounded-4">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">{editing ? 'Edit Category' : 'Add Category'}</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeModal} />
                </div>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Name *</label>
                      <input name="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={handleChange} />
                      {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Description *</label>
                      <textarea name="description" rows="3" className={`form-control ${errors.description ? 'is-invalid' : ''}`} value={form.description} onChange={handleChange} />
                      {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                    </div>
                    <div className="mb-1">
                      <label className="form-label fw-semibold">Icon class (Bootstrap Icons)</label>
                      <input name="icon" className="form-control" value={form.icon} onChange={handleChange} placeholder="e.g. bi-tag" />
                      <div className="form-text">Example: <code>bi-hamburger</code>, <code>bi-cup-straw</code></div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-outline-secondary" onClick={closeModal} disabled={saving}>Cancel</button>
                    <button type="submit" className="btn btn-brand" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update Category' : 'Add Category'}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show" onClick={closeModal} />
        </>
      )}
    </div>
  )
}

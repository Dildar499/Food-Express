import { useEffect, useMemo, useState } from 'react'
import { createMenuItem, deleteMenuItem, getCategories, getMenuItems, updateMenuItem } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../utils/formatters'
import { validateMenuItem } from '../../utils/validators'

const emptyForm = { name: '', category: '', price: '', description: '', image: '', isAvailable: true, isPopular: false }

export default function MenuManagement() {
  const { showToast } = useToast()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [menuData, catData] = await Promise.all([getMenuItems({ includeAll: true }), getCategories()])
      setItems(menuData)
      setCategories(catData)
    } catch (err) {
      showToast(err.message || 'Failed to load menu data.', { type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = search.toLowerCase().trim()
      const nameMatch = item.name.toLowerCase().includes(q)
      const catName = item.category?.name || item.category || ''
      const catMatch = categoryFilter === 'All' || catName === categoryFilter
      return nameMatch && catMatch
    })
  }, [items, search, categoryFilter])

  const openAdd = () => {
    setEditingItem(null)
    setForm({ ...emptyForm, category: categories[0]?._id || categories[0]?.id || '' })
    setErrors({})
    setShowModal(true)
  }

  const openEdit = (item) => {
    setEditingItem(item)
    setForm({
      name: item.name || '',
      category: item.category?._id || item.category?.id || item.category || '',
      price: item.price ?? '',
      description: item.description || '',
      image: item.image || '',
      isAvailable: item.isAvailable !== false,
      isPopular: Boolean(item.isPopular),
    })
    setErrors({})
    setShowModal(true)
  }

  const closeModal = () => { if (!saving) { setShowModal(false); setEditingItem(null); } }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateMenuItem(form)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price),
      }
      if (editingItem) {
        const updated = await updateMenuItem(editingItem._id || editingItem.id, payload)
        setItems((prev) => prev.map((i) => ((i._id || i.id) === (updated._id || updated.id) ? updated : i)))
        showToast('Menu item updated successfully.')
      } else {
        const created = await createMenuItem(payload)
        setItems((prev) => [created, ...prev])
        showToast('Menu item added successfully.')
      }
      setShowModal(false)
      setEditingItem(null)
    } catch (err) {
      showToast(err.message || 'Failed to save menu item.', { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This action cannot be undone.`)) return
    try {
      await deleteMenuItem(item._id || item.id)
      setItems((prev) => prev.filter((i) => (i._id || i.id) !== (item._id || item.id)))
      showToast('Menu item deleted.', { type: 'info', title: 'Deleted' })
    } catch (err) {
      showToast(err.message || 'Failed to delete item.', { type: 'error' })
    }
  }

  const toggleAvailability = async (item) => {
    try {
      const updated = await updateMenuItem(item._id || item.id, { isAvailable: !item.isAvailable })
      setItems((prev) => prev.map((i) => ((i._id || i.id) === (updated._id || updated.id) ? updated : i)))
      showToast(`${item.name} is now ${updated.isAvailable ? 'available' : 'unavailable'}.`, { type: 'info', title: 'Availability updated' })
    } catch (err) {
      showToast(err.message || 'Failed to update availability.', { type: 'error' })
    }
  }

  const categoryName = (item) => item.category?.name || item.category || '-'

  return (
    <div>
      <div className="dashboard-panel mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label className="form-label fw-semibold">Search items</label>
            <input type="text" className="form-control" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="col-sm-6 col-md-4">
            <label className="form-label fw-semibold">Category</label>
            <select className="form-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map((c) => <option key={c._id || c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="col-sm-6 col-md-3">
            <button type="button" className="btn btn-brand w-100" onClick={openAdd}>
              <i className="bi bi-plus-lg me-2" />Add Item
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-1">Menu Items</h5>
            <p className="text-muted small mb-0">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-warning" role="status" /><p className="text-muted mt-3 mb-0">Loading menu...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-journal-richtext" /></div>
            <h5 className="fw-bold">No menu items found</h5>
            <p className="text-muted mb-3">Add your first menu item to get started.</p>
            <button type="button" className="btn btn-brand" onClick={openAdd}>Add Item</button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Available</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id || item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img src={item.image || 'https://via.placeholder.com/80'} alt={item.name} className="dashboard-table-img" />
                        <div>
                          <div className="fw-semibold">{item.name}</div>
                          <div className="small text-muted" style={{ maxWidth: 280 }}>{item.description?.slice(0, 55)}{item.description?.length > 55 ? '...' : ''}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge bg-light text-dark border">{categoryName(item)}</span></td>
                    <td className="fw-semibold">{formatPrice(item.price)}</td>
                    <td><i className="bi bi-star-fill text-warning me-1" />{item.rating}</td>
                    <td>
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" role="switch" checked={item.isAvailable !== false} onChange={() => toggleAvailability(item)} aria-label={`Toggle availability for ${item.name}`} />
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item)} aria-label={`Delete ${item.name}`}>
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <>
          <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" role="dialog" aria-modal="true">
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
              <div className="modal-content border-0 rounded-4">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h5>
                  <button type="button" className="btn-close" aria-label="Close" onClick={closeModal} />
                </div>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="modal-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Name *</label>
                        <input name="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={form.name} onChange={handleChange} />
                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Category *</label>
                        <select name="category" className={`form-select ${errors.category ? 'is-invalid' : ''}`} value={form.category} onChange={handleChange}>
                          <option value="">Select category</option>
                          {categories.map((c) => <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>)}
                        </select>
                        {errors.category && <div className="invalid-feedback">{errors.category}</div>}
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Price ($) *</label>
                        <input name="price" type="number" step="0.01" min="0" className={`form-control ${errors.price ? 'is-invalid' : ''}`} value={form.price} onChange={handleChange} />
                        {errors.price && <div className="invalid-feedback">{errors.price}</div>}
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Image URL *</label>
                        <input name="image" className={`form-control ${errors.image ? 'is-invalid' : ''}`} value={form.image} onChange={handleChange} placeholder="https://..." />
                        {errors.image && <div className="invalid-feedback">{errors.image}</div>}
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-semibold">Description *</label>
                        <textarea name="description" rows="3" className={`form-control ${errors.description ? 'is-invalid' : ''}`} value={form.description} onChange={handleChange} />
                        {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                      </div>
                      <div className="col-md-6">
                        <div className="form-check form-switch mt-2">
                          <input className="form-check-input" type="checkbox" id="isAvailable" name="isAvailable" checked={form.isAvailable} onChange={handleChange} />
                          <label className="form-check-label fw-semibold" htmlFor="isAvailable">Available</label>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="form-check form-switch mt-2">
                          <input className="form-check-input" type="checkbox" id="isPopular" name="isPopular" checked={form.isPopular} onChange={handleChange} />
                          <label className="form-check-label fw-semibold" htmlFor="isPopular">Mark as popular</label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button type="button" className="btn btn-outline-secondary" onClick={closeModal} disabled={saving}>Cancel</button>
                    <button type="submit" className="btn btn-brand" disabled={saving}>
                      {saving ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
                    </button>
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

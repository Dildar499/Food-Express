import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHero from '../components/common/PageHero'
import FoodCard from '../components/public/FoodCard'
import { getCategories, getMenuItems } from '../services/api'

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All')
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '')
  const [sortBy, setSortBy] = useState('featured')

  useEffect(() => {
    let mounted = true
    Promise.all([getCategories(), getMenuItems()])
      .then(([categoryData, menuData]) => {
        if (!mounted) return
        setCategories(categoryData)
        setItems(menuData.filter((item) => item.isAvailable !== false && item.available !== false))
        setError('')
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Could not load the menu. Please try again.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const cat = searchParams.get('category')
    const q = searchParams.get('search')
    if (cat) setSelectedCategory(cat)
    if (q !== null) setSearchTerm(q)
  }, [searchParams])

  const categoryNames = useMemo(
    () => ['All', ...categories.map((category) => category.name)],
    [categories],
  )

  const filteredItems = useMemo(() => {
    let list = [...items]
    if (selectedCategory !== 'All') {
      list = list.filter((item) => {
        const categoryName = item.categoryName || item.category?.name || item.category || ''
        return categoryName.toLowerCase() === selectedCategory.toLowerCase()
      })
    }
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase().trim()
      list = list.filter(
        (item) =>
          String(item.name || '').toLowerCase().includes(query) ||
          String(item.categoryName || item.category?.name || item.category || '').toLowerCase().includes(query) ||
          String(item.description || '').toLowerCase().includes(query),
      )
    }
    if (sortBy === 'price-low') list.sort((a, b) => Number(a.price) - Number(b.price))
    if (sortBy === 'price-high') list.sort((a, b) => Number(b.price) - Number(a.price))
    if (sortBy === 'rating') list.sort((a, b) => Number(b.rating) - Number(a.rating))
    if (sortBy === 'name') list.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    return list
  }, [items, selectedCategory, searchTerm, sortBy])

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    const next = new URLSearchParams(searchParams)
    if (category === 'All') next.delete('category')
    else next.set('category', category)
    setSearchParams(next)
  }

  const handleSearchChange = (value) => {
    setSearchTerm(value)
    const next = new URLSearchParams(searchParams)
    if (value.trim()) next.set('search', value)
    else next.delete('search')
    setSearchParams(next, { replace: true })
  }

  const clearFilters = () => {
    setSelectedCategory('All')
    setSearchTerm('')
    setSortBy('featured')
    setSearchParams({})
  }

  return (
    <>
      <PageHero
        title="Our Menu"
        subtitle="Discover delicious dishes made fresh for you. Filter by category or search for your favorite."
        breadcrumb="Menu"
      />

      <section className="section-padding bg-white">
        <div className="container">
          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-exclamation-triangle-fill" />
              <span>{error}</span>
              <button type="button" className="btn btn-sm btn-outline-danger ms-auto" onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          )}

          <div className="card-soft p-3 p-md-4 mb-4">
            <div className="row g-3 align-items-end">
              <div className="col-lg-5">
                <label className="form-label fw-semibold">Search menu</label>
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by name, category, or description..."
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-sm-6 col-lg-4">
                <label className="form-label fw-semibold">Sort by</label>
                <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="name">Name (A-Z)</option>
                </select>
              </div>
              <div className="col-sm-6 col-lg-3">
                <button type="button" className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                  <i className="bi bi-x-circle me-2" />
                  Clear Filters
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="d-flex flex-wrap gap-2">
                {categoryNames.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => handleCategoryChange(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <p className="text-muted mb-0">
              Showing <span className="fw-semibold text-dark">{filteredItems.length}</span> item{filteredItems.length !== 1 ? 's' : ''}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              {searchTerm.trim() ? ` for "${searchTerm}"` : ''}
            </p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status" aria-label="Loading menu" />
              <p className="text-muted mt-3 mb-0">Loading menu...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <i className="bi bi-search" />
              </div>
              <h4 className="fw-bold">No items found</h4>
              <p className="text-muted mb-3">Try a different search term or category.</p>
              <button type="button" className="btn btn-brand" onClick={clearFilters}>
                View All Items
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredItems.map((item) => (
                <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={item.id}>
                  <FoodCard item={item} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

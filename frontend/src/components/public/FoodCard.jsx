import { useState } from 'react'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../utils/formatters'
import Rating from '../common/Rating'

export default function FoodCard({ item }) {
  const { items, addToCart } = useCart()
  const { showToast } = useToast()
  const [adding, setAdding] = useState(false)
  const unavailable = item.isAvailable === false || item.available === false
  const itemId = item.id || item._id
  const inCart = items.some((cartItem) => cartItem.id === itemId)

  const handleAdd = async () => {
    if (adding || unavailable) return
    setAdding(true)
    const added = await addToCart(item, 1)
    setAdding(false)
    if (added) showToast(`${item.name} was added to your cart.`)
  }

  return (
    <div className="food-card h-100">
      <div className="food-card-img-wrap">
        <img src={item.image} alt={item.name} className="food-card-img" loading="lazy" />
        <span className="food-card-badge">{item.categoryName || item.category?.name || item.category}</span>
        <button
          type="button"
          className={`favorite-btn${inCart ? ' in-cart' : ''}`}
          onClick={handleAdd}
          disabled={unavailable || adding}
          aria-pressed={inCart}
          aria-label={inCart ? `Add another ${item.name} to cart` : `Add ${item.name} to cart`}
          title={inCart ? 'Add another to cart' : 'Add to cart'}
        >
          <i className={`bi ${inCart ? 'bi-heart-fill' : 'bi-heart'}`} />
        </button>
      </div>
      <div className="p-3 p-md-4 d-flex flex-column h-100">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <h5 className="mb-0 fw-bold">{item.name}</h5>
          <span className="rating-pill">
            <i className="bi bi-star-fill text-warning" />
            {item.rating}
          </span>
        </div>
        <p className="text-muted small mb-3 flex-grow-1">{item.description}</p>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="food-price">{formatPrice(item.price)}</div>
          <div className="small text-muted d-flex align-items-center gap-2">
            <Rating value={item.rating} />
            <span>({item.reviewsCount ?? item.reviews ?? 0})</span>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-brand w-100"
          onClick={handleAdd}
          disabled={unavailable || adding}
        >
          {adding ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Adding...
            </>
          ) : (
            <>
              <i className="bi bi-bag-plus me-2" />
              {unavailable ? 'Unavailable' : 'Add to Cart'}
            </>
          )}
        </button>
      </div>
    </div>
  )
}

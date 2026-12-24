import express from 'express'
import { body, param } from 'express-validator'
import {
  GUEST_ID_REGEX,
  addCartItem,
  clearCart,
  getCart,
  mergeGuestCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js'
import { protect } from '../middleware/authMiddleware.js'
import { optionalProtect } from '../middleware/optionalAuth.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.get('/', optionalProtect, getCart)

router.post(
  '/items',
  optionalProtect,
  [
    body('menuItemId').isMongoId().withMessage('Valid menuItemId is required'),
    body('quantity').optional().isInt({ min: 1, max: 99 }).withMessage('Quantity must be between 1 and 99'),
  ],
  validate,
  addCartItem,
)

router.put(
  '/items/:menuItemId',
  optionalProtect,
  [
    param('menuItemId').isMongoId().withMessage('Valid menuItemId is required'),
    body('quantity').isInt({ min: 1, max: 99 }).withMessage('Quantity must be between 1 and 99'),
  ],
  validate,
  updateCartItem,
)

router.delete(
  '/items/:menuItemId',
  optionalProtect,
  [param('menuItemId').isMongoId().withMessage('Valid menuItemId is required')],
  validate,
  removeCartItem,
)

router.delete('/', optionalProtect, clearCart)

router.post(
  '/merge',
  protect,
  [
    body('guestId').optional().matches(GUEST_ID_REGEX).withMessage('Invalid guest cart identifier'),
  ],
  validate,
  mergeGuestCart,
)

export default router

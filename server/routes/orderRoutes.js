import express from 'express'
import { body } from 'express-validator'
import {
  createOrder,
  getAllOrders,
  getMyOrderById,
  getMyOrders,
  trackOrderByNumber,
  updateOrderStatus,
} from '../controllers/orderController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import { optionalProtect } from '../middleware/optionalAuth.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.post(
  '/',
  optionalProtect,
  [
    body('items').isArray({ min: 1 }).withMessage('Order items are required'),
    body('items.*.menuItemId').optional().isString(),
    body('items.*.id').optional().isString(),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('customer.name').trim().notEmpty().withMessage('Customer name is required'),
    body('customer.email').trim().isEmail().withMessage('Valid customer email is required'),
    body('customer.phone').trim().notEmpty().withMessage('Customer phone is required'),
    body('customer.address').trim().notEmpty().withMessage('Delivery address is required'),
    body('paymentMethod').optional().isIn(['Cash on Delivery', 'Card', 'Card (Demo)']).withMessage('Invalid payment method'),
    body('note').optional().trim(),
  ],
  validate,
  createOrder,
)

router.get('/my', protect, getMyOrders)
router.get('/my/:id', protect, getMyOrderById)
router.get('/track/:orderNumber', trackOrderByNumber)

// Owner routes
router.get('/', protect, authorizeRoles('owner', 'admin'), getAllOrders)
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('owner', 'admin'),
  [body('status').notEmpty().withMessage('Status is required')],
  validate,
  updateOrderStatus,
)

export default router

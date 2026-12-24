import express from 'express'
import { param } from 'express-validator'
import { getDashboardStats } from '../controllers/dashboardController.js'
import { getActiveCarts, getCartDetails } from '../controllers/cartController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.get('/stats', protect, authorizeRoles('owner', 'admin'), getDashboardStats)
router.get('/carts', protect, authorizeRoles('owner', 'admin'), getActiveCarts)
router.get(
  '/carts/:id',
  protect,
  authorizeRoles('owner', 'admin'),
  [param('id').isMongoId().withMessage('Valid cart id is required')],
  validate,
  getCartDetails,
)

export default router

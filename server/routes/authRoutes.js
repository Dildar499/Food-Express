import express from 'express'
import { body } from 'express-validator'
import { getMe, login, logout, register, updateProfile } from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name is too short'),
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('phone').optional().trim(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register,
)

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login,
)

router.post('/logout', protect, logout)
router.get('/me', protect, getMe)
router.put(
  '/profile',
  protect,
  [
    body('name').optional().trim().isLength({ min: 2 }).withMessage('Name is too short'),
    body('phone').optional().trim(),
    body('address').optional().trim(),
  ],
  validate,
  updateProfile,
)

export default router

import express from 'express'
import { body } from 'express-validator'
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  getMenuItems,
  updateMenuItem,
} from '../controllers/menuController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'
import upload from '../middleware/uploadMiddleware.js'
import { optionalProtect } from '../middleware/optionalAuth.js'

const router = express.Router()

const createMenuValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a valid number'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('rating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  body('isAvailable').optional().isBoolean().toBoolean(),
  body('isPopular').optional().isBoolean().toBoolean(),
]

const updateMenuValidators = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a valid number'),
  body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
  body('rating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  body('isAvailable').optional().isBoolean().toBoolean(),
  body('isPopular').optional().isBoolean().toBoolean(),
]

router.get('/', optionalProtect, getMenuItems)
router.get('/:id', optionalProtect, getMenuItemById)

router.post(
  '/',
  protect,
  authorizeRoles('owner', 'admin'),
  upload.single('image'),
  createMenuValidators,
  validate,
  createMenuItem,
)

router.put(
  '/:id',
  protect,
  authorizeRoles('owner', 'admin'),
  upload.single('image'),
  updateMenuValidators,
  validate,
  updateMenuItem,
)

router.delete('/:id', protect, authorizeRoles('owner', 'admin'), deleteMenuItem)

export default router

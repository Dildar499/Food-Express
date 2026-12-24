import express from 'express'
import { body } from 'express-validator'
import { createCategory, deleteCategory, getCategories, updateCategory } from '../controllers/categoryController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.get('/', getCategories)

router.post(
  '/',
  protect,
  authorizeRoles('owner', 'admin'),
  [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    body('description').optional().trim(),
    body('icon').optional().trim(),
    body('image').optional().trim(),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  ],
  validate,
  createCategory,
)

router.put(
  '/:id',
  protect,
  authorizeRoles('owner', 'admin'),
  [
    body('name').optional().trim().notEmpty().withMessage('Category name cannot be empty'),
    body('description').optional().trim(),
    body('icon').optional().trim(),
    body('image').optional().trim(),
    body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  ],
  validate,
  updateCategory,
)

router.delete('/:id', protect, authorizeRoles('owner', 'admin'), deleteCategory)

export default router

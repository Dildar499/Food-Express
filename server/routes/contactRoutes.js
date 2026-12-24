import express from 'express'
import { body } from 'express-validator'
import { getContactMessages, submitContactMessage } from '../controllers/contactController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'
import validate from '../middleware/validate.js'

const router = express.Router()

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
  ],
  validate,
  submitContactMessage,
)

router.get('/', protect, authorizeRoles('owner', 'admin'), getContactMessages)

export default router

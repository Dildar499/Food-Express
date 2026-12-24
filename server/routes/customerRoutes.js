import express from 'express'
import { getCustomers } from '../controllers/customerController.js'
import { authorizeRoles, protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.get('/', protect, authorizeRoles('owner', 'admin'), getCustomers)

export default router

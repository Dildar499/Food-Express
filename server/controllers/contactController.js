import asyncHandler from '../utils/asyncHandler.js'
import ContactMessage from '../models/ContactMessage.js'
import { sendSuccess } from '../utils/response.js'

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body
  const doc = await ContactMessage.create({ name, email, subject, message })
  sendSuccess(res, {
    statusCode: 201,
    message: 'Message sent successfully. We will get back to you soon.',
    data: doc,
  })
})

export const getContactMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query
  const pageNum = Math.max(1, parseInt(page, 10) || 1)
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
  const skip = (pageNum - 1) * limitNum

  const [messages, total] = await Promise.all([
    ContactMessage.find().sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    ContactMessage.countDocuments(),
  ])

  sendSuccess(res, {
    message: 'Contact messages fetched',
    data: messages,
    meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) || 1 },
  })
})

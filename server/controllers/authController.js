import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import User from '../models/User.js'
import { clearAuthCookie, generateToken, setAuthCookie } from '../utils/generateToken.js'
import { sendSuccess } from '../utils/response.js'

const buildAuthPayload = (user, token) => ({
  user: user.toSafeObject(),
  token,
})

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body

  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing) {
    throw new ApiError(409, 'Email already registered')
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: 'customer',
  })

  const token = generateToken(user._id, user.role)
  setAuthCookie(res, token)

  sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: buildAuthPayload(user, token),
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user) {
    throw new ApiError(401, 'Invalid email or password')
  }

  const isMatch = await user.matchPassword(password)
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password')
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account is disabled. Please contact support.')
  }

  const token = generateToken(user._id, user.role)
  setAuthCookie(res, token)

  sendSuccess(res, {
    message: 'Logged in successfully',
    data: buildAuthPayload(user, token),
  })
})

export const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res)
  sendSuccess(res, { message: 'Logged out successfully', data: null })
})

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    message: 'Current user fetched',
    data: { user: req.user },
  })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body

  const user = await User.findById(req.user._id)
  if (!user) throw new ApiError(404, 'User not found')

  if (name !== undefined) user.name = name
  if (phone !== undefined) user.phone = phone
  if (address !== undefined) user.address = address

  await user.save()

  sendSuccess(res, {
    message: 'Profile updated successfully',
    data: { user: user.toSafeObject() },
  })
})

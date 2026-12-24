import jwt from 'jsonwebtoken'
import asyncHandler from '../utils/asyncHandler.js'
import ApiError from '../utils/ApiError.js'
import User from '../models/User.js'

const getAuthTokens = (req) => {
  const tokens = []
  const authorization = req.headers.authorization

  // Prefer the explicit Bearer token. A stale httpOnly cookie must not block
  // a fresh token that was just stored by the frontend.
  if (authorization && authorization.startsWith('Bearer ')) {
    tokens.push(authorization.split(' ')[1])
  }
  if (req.cookies && req.cookies.token) {
    tokens.push(req.cookies.token)
  }

  return [...new Set(tokens.filter(Boolean))]
}

export const protect = asyncHandler(async (req, res, next) => {
  const tokens = getAuthTokens(req)
  if (tokens.length === 0) {
    throw new ApiError(401, 'Not authorized. Please log in.')
  }

  let lastError = new ApiError(401, 'Not authorized. Invalid or expired token.')

  for (const token of tokens) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.id).select('-password')
      if (user) {
        req.user = user
        return next()
      }
      lastError = new ApiError(401, 'Not authorized. User not found.')
    } catch (error) {
      if (error instanceof ApiError) {
        lastError = error
      } else {
        lastError = new ApiError(401, 'Not authorized. Invalid or expired token.')
      }
    }
  }

  throw lastError
})

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'))
    }
    next()
  }
}

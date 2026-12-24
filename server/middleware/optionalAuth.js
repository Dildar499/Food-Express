import jwt from 'jsonwebtoken'
import asyncHandler from '../utils/asyncHandler.js'
import User from '../models/User.js'

const getAuthTokens = (req) => {
  const tokens = []
  const authorization = req.headers.authorization
  if (authorization && authorization.startsWith('Bearer ')) {
    tokens.push(authorization.split(' ')[1])
  }
  if (req.cookies && req.cookies.token) {
    tokens.push(req.cookies.token)
  }
  return [...new Set(tokens.filter(Boolean))]
}

// Attaches req.user when a valid token is present; otherwise continues as guest.
export const optionalProtect = asyncHandler(async (req, res, next) => {
  for (const token of getAuthTokens(req)) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.id).select('-password')
      if (user) {
        req.user = user
        break
      }
    } catch {
      // Try the next token, then fall through as guest.
    }
  }
  next()
})

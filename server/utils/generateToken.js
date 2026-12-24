import jwt from 'jsonwebtoken'

const DEFAULT_EXPIRES_IN = '7d'

const parseExpiresIn = (value) => {
  const match = String(value || '').match(/^(\d+)([smhd])$/)
  if (!match) return 7 * 24 * 60 * 60 * 1000

  const amount = Number(match[1])
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  }
  return amount * multipliers[match[2]]
}

export const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN,
  })
}

export const setAuthCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production'
  res.cookie('token', token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: parseExpiresIn(process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN),
    path: '/',
  })
}

export const clearAuthCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production'
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  })
}

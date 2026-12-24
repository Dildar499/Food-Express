import path from 'path'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'

import authRoutes from './routes/authRoutes.js'
import menuRoutes from './routes/menuRoutes.js'
import categoryRoutes from './routes/categoryRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import contactRoutes from './routes/contactRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import { errorHandler, notFound } from './middleware/errorMiddleware.js'

const app = express()

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
const allowedOrigins = [clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173']

app.set('trust proxy', 1)

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser requests (no origin) and allowed dev/client origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Not allowed by CORS'))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'))
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
})

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
})

app.use('/api', apiLimiter)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

app.use('/uploads', express.static(path.resolve('uploads')))

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FoodExpress API is running',
    data: { status: 'ok', timestamp: new Date().toISOString() },
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/menu', menuRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/contact', contactRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/cart', cartRoutes)

app.use(notFound)
app.use(errorHandler)

export default app

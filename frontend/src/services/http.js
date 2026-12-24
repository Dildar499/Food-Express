import axios from 'axios'
import { getGuestCartId } from './storage'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_KEY = 'foodexpress_token'
export const UNAUTHORIZED_EVENT = 'foodexpress:unauthorized'

const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Attach Bearer token when available (cookie auth still works too)
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  if (String(config.url || '').startsWith('/cart')) {
    const guestId = getGuestCartId()
    if (guestId) config.headers['X-Guest-Cart-Id'] = guestId
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Something went wrong. Please try again.'

    if (status === 401 && error?.config?.url !== '/auth/login') {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    }

    const normalized = new Error(message)
    normalized.status = status
    normalized.data = error?.response?.data
    return Promise.reject(normalized)
  },
)

export { TOKEN_KEY }
export default http

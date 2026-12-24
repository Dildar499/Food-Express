import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getMe, loginRequest, logoutRequest } from '../services/api'
import { TOKEN_KEY, UNAUTHORIZED_EVENT } from '../services/http'
import { loadJSON, removeKey, saveJSON } from '../services/storage'

const AuthContext = createContext(null)
const AUTH_KEY = 'foodexpress_auth'

const DEMO_OWNER = {
  email: 'webtech754@gmail.com',
  password: 'Dildar@123',
  name: 'Alex Morgan',
  role: 'owner',
}

const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  removeKey(AUTH_KEY)
}

const normalizeUser = (user) => {
  if (!user) return null
  return {
    id: user.id || user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    address: user.address || '',
    role: user.role || 'customer',
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => normalizeUser(loadJSON(AUTH_KEY, null)))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true

    const handleUnauthorized = () => {
      if (!mounted) return
      clearSession()
      setUser(null)
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)

    const bootstrap = async () => {
      const cached = normalizeUser(loadJSON(AUTH_KEY, null))
      const token = localStorage.getItem(TOKEN_KEY)

      // No token and no cached session: nothing to restore.
      if (!token && !cached) {
        setReady(true)
        return
      }

      try {
        const me = await getMe()
        if (me && mounted) {
          const normalized = normalizeUser(me)
          setUser(normalized)
          saveJSON(AUTH_KEY, normalized)
        } else if (mounted) {
          clearSession()
          setUser(null)
        }
      } catch (error) {
        // Only a real 401 means the session is invalid. Network errors should
        // keep the cached session so temporary API downtime doesn't log users out.
        if (error?.status === 401 && mounted) {
          clearSession()
          setUser(null)
        }
      } finally {
        if (mounted) setReady(true)
      }
    }

    bootstrap()
    return () => {
      mounted = false
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])

  useEffect(() => {
    if (user) saveJSON(AUTH_KEY, user)
    else removeKey(AUTH_KEY)
  }, [user])

  const login = async ({ email, password }) => {
    try {
      const data = await loginRequest({ email, password })
      const normalized = normalizeUser(data?.user)
      if (!normalized) throw new Error('Login response did not include a user.')

      if (data?.token) localStorage.setItem(TOKEN_KEY, data.token)
      setUser(normalized)
      return { ok: true, user: normalized }
    } catch (error) {
      return { ok: false, error: error.message || 'Invalid email or password.' }
    }
  }

  const logout = async () => {
    try {
      await logoutRequest()
    } catch {
      // Always clear local session, even if the API is unavailable.
    }
    clearSession()
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      setUser,
      ready,
      isAuthenticated: Boolean(user),
      isOwner: user?.role === 'owner' || user?.role === 'admin',
      login,
      logout,
      demoCredentials: { email: DEMO_OWNER.email, password: DEMO_OWNER.password },
    }),
    [user, ready],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

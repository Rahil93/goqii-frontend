import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { authApi } from '../api/authApi'
import { setSessionExpiredHandler } from '../api/client'
import { clearSession, getSession, setSession, updateSessionUser } from '../utils/tokenStorage'
import { normalizeUser, toSession } from '../utils/session'

/**
 * Holds the logged-in user and session status for the whole app.
 * status: 'loading' (validating a stored token) | 'authenticated' | 'unauthenticated'
 */
function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user ?? null)
  const [status, setStatus] = useState(() => (getSession() ? 'loading' : 'unauthenticated'))

  const resetAuth = useCallback(() => {
    clearSession()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  // The API client ends the session when a token refresh fails.
  useEffect(() => {
    setSessionExpiredHandler(resetAuth)
    return () => setSessionExpiredHandler(null)
  }, [resetAuth])

  // Validate a stored token on startup (the client refreshes it if expired).
  useEffect(() => {
    if (!getSession()) return

    let cancelled = false

    authApi
      .me()
      .then((res) => {
        if (cancelled) return
        const freshUser = normalizeUser(res.data)
        updateSessionUser(freshUser)
        setUser(freshUser)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!cancelled) resetAuth()
      })

    return () => {
      cancelled = true
    }
  }, [resetAuth])

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials)
    const session = toSession(res.data)
    setSession(session)
    setUser(session.user)
    setStatus('authenticated')
    return res
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Token may already be invalid; clear local state regardless.
    }
    resetAuth()
  }, [resetAuth])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      isAdmin: user?.role === 'admin',
      login,
      logout,
    }),
    [user, status, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider

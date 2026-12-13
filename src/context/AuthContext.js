import { createContext } from 'react'

/**
 * Value: { user, status, isAuthenticated, isAdmin, login, logout }
 * Provided by AuthProvider; read it with the useAuth() hook.
 */
export const AuthContext = createContext(null)

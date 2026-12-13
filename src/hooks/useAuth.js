import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * Access the auth session from any component:
 *   const { user, isAuthenticated, isAdmin, login, logout } = useAuth()
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getSafeRedirect } from '../utils/navigation'
import FullPageLoader from '../components/FullPageLoader/FullPageLoader'

/**
 * Renders child routes (login, register) only for logged-out users.
 * Logged-in users go back to the page they came from, or the tasks page.
 */
function GuestRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageLoader />

  if (status === 'authenticated') {
    return <Navigate to={getSafeRedirect(location)} replace />
  }

  return <Outlet />
}

export default GuestRoute

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'
import { hasRole } from '../utils/permissions'
import FullPageLoader from '../components/FullPageLoader/FullPageLoader'
import ForbiddenPage from '../pages/Forbidden/ForbiddenPage'

/**
 * Renders child routes only for logged-in users; others go to the login page,
 * which sends them back here (state.from) after logging in.
 *
 * @param {string[]} [roles] restrict to these role slugs, e.g. ['admin'].
 *   UI gating only — the backend enforces the real permission checks.
 */
function ProtectedRoute({ roles }) {
  const { status, user } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageLoader />

  if (status !== 'authenticated') {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />
  }

  if (roles && !hasRole(user, roles)) {
    return <ForbiddenPage />
  }

  return <Outlet />
}

export default ProtectedRoute

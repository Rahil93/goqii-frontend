import { Navigate, Route, Routes } from 'react-router-dom'
import { DEFAULT_AUTHENTICATED_ROUTE, LEGACY_REDIRECTS, ROUTES } from '../constants/routes'
import ProtectedRoute from './ProtectedRoute'
import GuestRoute from './GuestRoute'
import RegisterPage from '../pages/Register/RegisterPage'
import LoginPage from '../pages/Login/LoginPage'
import TasksPage from '../pages/Tasks/TasksPage'
import NotFoundPage from '../pages/NotFound/NotFoundPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<Navigate to={DEFAULT_AUTHENTICATED_ROUTE} replace />} />

      {/* Logged-out users only */}
      <Route element={<GuestRoute />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      </Route>

      {/* Logged-in users (any role). Admin-only pages: <Route element={<ProtectedRoute roles={['admin']} />}> */}
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.TASKS} element={<TasksPage />} />
      </Route>

      {/* Old URLs (bookmarks, history) → their current pages */}
      {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
        <Route key={from} path={from} element={<Navigate to={to} replace />} />
      ))}

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default AppRoutes

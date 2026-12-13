export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  TASKS: '/tasks',
}

/** Where logged-in users land by default. */
export const DEFAULT_AUTHENTICATED_ROUTE = ROUTES.TASKS

/**
 * Pages a user may be sent back to after logging in. Add every new
 * ProtectedRoute page here, or post-login redirects to it fall back to the default.
 */
export const REDIRECTABLE_ROUTES = [ROUTES.TASKS]

/** Old URLs that still get bookmarked or linked: path → current route. */
export const LEGACY_REDIRECTS = {
  '/dashboard': ROUTES.TASKS,
}

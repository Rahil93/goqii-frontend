import { matchPath } from 'react-router-dom'
import { DEFAULT_AUTHENTICATED_ROUTE, REDIRECTABLE_ROUTES } from '../constants/routes'

/**
 * Post-login redirect target from router state (`state.from`).
 *
 * Only paths that match a known app page are allowed. This prevents open
 * redirects ("//evil.com") and also stale targets: React Router keeps
 * `state.from` in the browser history entry across reloads, so it can point to a
 * page that no longer exists.
 */
export const getSafeRedirect = (location) => {
  const from = location?.state?.from
  const path = from?.pathname

  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    return DEFAULT_AUTHENTICATED_ROUTE
  }

  const isKnownPage = REDIRECTABLE_ROUTES.some((pattern) => matchPath({ path: pattern, end: true }, path))
  if (!isKnownPage) return DEFAULT_AUTHENTICATED_ROUTE

  // Keep the query string (e.g. filters), but only from the same validated location.
  const search = typeof from.search === 'string' && from.search.startsWith('?') ? from.search : ''
  return `${path}${search}`
}

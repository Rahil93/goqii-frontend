import axios from 'axios'
import { clearSession, getAccessToken, getRefreshToken, setSession } from '../utils/tokenStorage'
import { toSession } from '../utils/session'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  // CSRF: auth is a Bearer header only. Never send cookies to the API; the
  // backend skips CSRF checks for /api on that assumption.
  withCredentials: false,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

const GENERIC_ERROR = 'Something went wrong. Please try again.'

/**
 * Normalize any axios failure into `{ status, message, errors, canceled? }` so
 * callers never need to know about axios internals.
 */
const toApiError = (error) => {
  if (axios.isCancel(error)) {
    return { status: 0, message: 'Request canceled', errors: {}, canceled: true }
  }

  if (error.response) {
    const { status, data } = error.response
    return {
      status,
      // Never surface server-side error details (stack traces, SQL, debug text).
      message: status >= 500 ? GENERIC_ERROR : (data?.message ?? GENERIC_ERROR),
      errors: status >= 500 ? {} : (data?.errors ?? {}),
    }
  }

  if (error.code === 'ECONNABORTED') {
    return { status: 0, message: 'The request timed out. Please try again.', errors: {} }
  }

  return {
    status: 0,
    message: 'Unable to reach the server. Please check your connection.',
    errors: {},
  }
}

// --- Session expiry hook (set by AuthProvider to sync React state) -------------

let onSessionExpired = () => {}

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler ?? (() => {})
}

// --- Token refresh (single-flight) ---------------------------------------------

// 401s from these endpoints are real auth failures, not expired access tokens.
const NO_REFRESH_URLS = ['/users/login', '/users/register', '/users/refresh']

let refreshPromise = null

/**
 * Refresh tokens are single-use and rotate on every call; re-using an old one
 * makes the backend revoke ALL of the user's refresh tokens. So concurrent 401s
 * must share one refresh request.
 */
const refreshSession = () => {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken()

    refreshPromise = (
      refreshToken
        ? client.post('/users/refresh', { refresh_token: refreshToken })
        : Promise.reject({ status: 401, message: 'Your session has expired. Please log in again.', errors: {} })
    )
      .then((res) => {
        const session = toSession(res.data)
        setSession(session)
        return session.token
      })
      .finally(() => {
        refreshPromise = null
      })
  }

  return refreshPromise
}

// --- Interceptors --------------------------------------------------------------

client.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  // Resolve with the API envelope: { success, statusCode, message, data, ... }
  (response) => response.data,
  async (error) => {
    const original = error.config
    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !NO_REFRESH_URLS.some((url) => original.url?.startsWith(url))

    if (!shouldRefresh) {
      return Promise.reject(toApiError(error))
    }

    original._retry = true
    try {
      const token = await refreshSession()
      original.headers.Authorization = `Bearer ${token}`
      return client(original)
    } catch (refreshError) {
      clearSession()
      onSessionExpired()
      return Promise.reject(refreshError?.status !== undefined ? refreshError : toApiError(refreshError))
    }
  },
)

export default client

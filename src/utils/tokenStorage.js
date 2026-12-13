const STORAGE_KEY = 'goqii.auth'

/**
 * Persisted session: { token, refreshToken, user } or null.
 */
export const getSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return session?.token ? session : null
  } catch {
    return null
  }
}

export const getAccessToken = () => getSession()?.token ?? null

export const getRefreshToken = () => getSession()?.refreshToken ?? null

export const setSession = (session) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
}

export const updateSessionUser = (user) => {
  const session = getSession()
  if (session) setSession({ ...session, user })
}

export const clearSession = () => {
  localStorage.removeItem(STORAGE_KEY)
}

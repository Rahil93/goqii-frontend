/**
 * The backend returns the user in two shapes:
 *   login/refresh → { ..., role: { id, name, slug } }
 *   /users/me     → { ..., roles: ['admin'] }
 * The app always uses { id, firstname, lastname, email, role } with `role` = slug.
 */
export const normalizeUser = (user) => {
  if (!user) return null

  return {
    id: user.id,
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    role: user.role?.slug ?? user.role ?? user.roles?.[0] ?? null,
  }
}

/** Map login/refresh response `data` to the persisted session. */
export const toSession = (data) => ({
  token: data.token,
  refreshToken: data.refresh_token,
  user: normalizeUser(data.user),
})

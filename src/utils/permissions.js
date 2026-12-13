// UI-side mirror of the backend rules in config/permissions.php.
// These only decide what to show; the backend still enforces every check.

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
}

export const hasRole = (user, roles) => Boolean(user?.role && roles.includes(user.role))

/** Admins manage every task; users only their own. */
export const canManageTask = (user, task) =>
  Boolean(user && task && (user.role === ROLES.ADMIN || task.owner_id === user.id))

/** Only admins can see and assign task owners. */
export const canAssignOwner = (user) => user?.role === ROLES.ADMIN

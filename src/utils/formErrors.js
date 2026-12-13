/**
 * Convert CakePHP validation errors into antd `form.setFields()` input.
 *
 * { email: { _isUnique: 'This email is already registered.' } }
 *   → [{ name: 'email', errors: ['This email is already registered.'] }]
 */
export const toFormFields = (apiErrors = {}) =>
  Object.entries(apiErrors).map(([name, rules]) => ({
    name,
    errors: typeof rules === 'string' ? [rules] : Object.values(rules ?? {}),
  }))

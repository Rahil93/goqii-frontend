import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_PRIORITY,
  DEFAULT_STATUS,
  MAX_PAGE_SIZE,
  PRIORITY_VALUES,
  SORTABLE_FIELDS,
  STATUS_VALUES,
} from '../constants/tasks'
import { formatApiDate, parseApiDate } from './date'
import { sanitizeText } from './sanitize'

const toPositiveInt = (value) => {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

const clamp = (value, min, max, fallback) => {
  const n = toPositiveInt(value)
  return n === null ? fallback : Math.min(Math.max(n, min), max)
}

/** Form initial values for create (task = null) or edit. */
export const toFormValues = (task) => {
  if (!task) {
    return { title: '', description: '', status: DEFAULT_STATUS, priority: DEFAULT_PRIORITY, due_date: null }
  }

  return {
    title: task.title ?? '',
    description: task.description ?? '',
    status: task.status,
    priority: task.priority,
    due_date: parseApiDate(task.due_date),
    owner_id: task.owner_id ?? undefined,
  }
}

/**
 * Form values → API payload: sanitized text, whitelisted enums, DD-MM-YYYY date.
 * owner_id is only included for admins (the backend ignores it for users anyway).
 */
export const toTaskPayload = (values, { isAdmin = false } = {}) => {
  const payload = {
    title: sanitizeText(values.title),
    description: sanitizeText(values.description, { multiline: true }),
    status: STATUS_VALUES.includes(values.status) ? values.status : DEFAULT_STATUS,
    priority: PRIORITY_VALUES.includes(values.priority) ? values.priority : DEFAULT_PRIORITY,
    due_date: formatApiDate(values.due_date),
  }

  const ownerId = toPositiveInt(values.owner_id)
  if (isAdmin && ownerId !== null) {
    payload.owner_id = ownerId
  }

  return payload
}

/** Only the payload fields that differ from the original task (for PATCH). */
export const diffPayload = (original, next) =>
  Object.fromEntries(Object.entries(next).filter(([key, value]) => original[key] !== value))

/**
 * List query state → API query params. Only known values are sent, so a
 * tampered state can't inject arbitrary sort columns or filters.
 */
export const buildListParams = (query, { isAdmin = false } = {}) => {
  const params = {
    page: clamp(query.page, 1, Number.MAX_SAFE_INTEGER, 1),
    limit: clamp(query.limit, 1, MAX_PAGE_SIZE, DEFAULT_PAGE_SIZE),
  }

  if (STATUS_VALUES.includes(query.status)) {
    params.status = query.status
  }

  if (SORTABLE_FIELDS.includes(query.sort)) {
    params.sort = query.sort
    params.direction = query.direction === 'desc' ? 'desc' : 'asc'
  }

  const ownerId = toPositiveInt(query.ownerId)
  if (isAdmin && ownerId !== null) {
    params.owner_id = ownerId
  }

  return params
}

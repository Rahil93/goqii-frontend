// Keep in sync with TasksTable::STATUSES / PRIORITIES and validationDefault() in the backend.

export const TASK_STATUSES = [
  { value: 'todo', label: 'To do', color: 'default' },
  { value: 'in-progress', label: 'In progress', color: 'processing' },
  { value: 'done', label: 'Done', color: 'success' },
]

export const TASK_PRIORITIES = [
  { value: 'low', label: 'Low', color: 'default' },
  { value: 'medium', label: 'Medium', color: 'blue' },
  { value: 'high', label: 'High', color: 'orange' },
  { value: 'urgent', label: 'Urgent', color: 'red' },
]

export const STATUS_VALUES = TASK_STATUSES.map((s) => s.value)
export const PRIORITY_VALUES = TASK_PRIORITIES.map((p) => p.value)

export const DEFAULT_STATUS = 'todo'
export const DEFAULT_PRIORITY = 'medium'

/** The API sends and accepts due dates only in this format. */
export const DATE_FORMAT = 'DD-MM-YYYY'
export const DATETIME_FORMAT = 'DD-MM-YYYY HH:mm'

export const TITLE_MAX = 255
// The backend column is TEXT with no limit; cap it client-side to keep payloads sane.
export const DESCRIPTION_MAX = 2000

/** Fields the API allows in `sort` (TasksController::index sortableFields). */
export const SORTABLE_FIELDS = ['id', 'title', 'status', 'priority', 'due_date', 'created', 'updated']

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 100
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

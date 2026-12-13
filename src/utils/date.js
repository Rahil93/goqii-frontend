import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { DATE_FORMAT, DATETIME_FORMAT } from '../constants/tasks'

dayjs.extend(customParseFormat)

/** 'DD-MM-YYYY' → dayjs (strict), or null when empty/invalid. */
export const parseApiDate = (value) => {
  if (!value) return null
  const date = dayjs(value, DATE_FORMAT, true)
  return date.isValid() ? date : null
}

/** dayjs → 'DD-MM-YYYY', or null. */
export const formatApiDate = (date) => (date && dayjs.isDayjs(date) && date.isValid() ? date.format(DATE_FORMAT) : null)

/** ISO timestamp (created/updated) → display string. */
export const formatDateTime = (value) => {
  if (!value) return ''
  const date = dayjs(value)
  return date.isValid() ? date.format(DATETIME_FORMAT) : ''
}

export const startOfToday = () => dayjs().startOf('day')

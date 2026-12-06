import { HttpError } from './errors.js'

export const VALID_WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

const WEEKDAY_LOOKUP = new Map(
  VALID_WEEKDAYS.map(day => [day.toLowerCase(), day])
)

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/

/**
 * Normalizes a weekday string (e.g. "monday" -> "Monday") or throws 400 if invalid.
 */
export function normalizeWeekday(input) {
  if (typeof input !== 'string' || !input.trim()) {
    throw new HttpError(400, 'weekday is required.')
  }

  const normalized = WEEKDAY_LOOKUP.get(input.trim().toLowerCase())
  if (!normalized) {
    throw new HttpError(
      400,
      `Invalid weekday "${input}". Expected one of: ${VALID_WEEKDAYS.join(', ')}.`
    )
  }

  return normalized
}

/**
 * Parses a 24-hour time string ("HH:MM" or "HH:MM:SS") into total seconds since 00:00:00
 * and canonical "HH:MM:SS" string.
 */
export function parseTime(value, fieldName = 'time') {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${fieldName} is required in HH:MM or HH:MM:SS format.`)
  }

  const match = TIME_PATTERN.exec(value.trim())
  if (!match) {
    throw new HttpError(
      400,
      `Invalid ${fieldName} "${value}". Expected 24-hour HH:MM or HH:MM:SS format.`
    )
  }

  const hours = Number.parseInt(match[1], 10)
  const minutes = Number.parseInt(match[2], 10)
  const seconds = match[3] ? Number.parseInt(match[3], 10) : 0

  return {
    seconds: hours * 3600 + minutes * 60 + seconds,
    formatted: `${match[1]}:${match[2]}:${match[3] ?? '00'}`,
  }
}

/**
 * Validates a [startTime, endTime) range and returns canonical start/end representations.
 */
export function validateTimeRange(startTime, endTime) {
  const start = parseTime(startTime, 'startTime')
  const end = parseTime(endTime, 'endTime')

  if (end.seconds <= start.seconds) {
    throw new HttpError(400, 'endTime must be strictly later than startTime.')
  }

  return { start, end }
}

/**
 * Returns true if two half-open time intervals [startA, endA) and [startB, endB) overlap.
 * Adjacent intervals (e.g. 09:00-10:00 and 10:00-11:00) do not conflict.
 */
export function hasTimeConflict(startA, endA, startB, endB) {
  const aStart = typeof startA === 'number' ? startA : parseTime(startA, 'startA').seconds
  const aEnd = typeof endA === 'number' ? endA : parseTime(endA, 'endA').seconds
  const bStart = typeof startB === 'number' ? startB : parseTime(startB, 'startB').seconds
  const bEnd = typeof endB === 'number' ? endB : parseTime(endB, 'endB').seconds

  return aStart < bEnd && aEnd > bStart
}

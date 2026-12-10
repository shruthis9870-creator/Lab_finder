import { supabase } from './supabase.js'
import { computeLabAvailability, validateLabSearch } from '../utils/time.js'

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
]

/**
 * Fetches all active laboratories from the `laboratories` table ordered by ID.
 */
export async function fetchLaboratories() {
  const { data, error } = await supabase
    .from('laboratories')
    .select('id, name, block, floor, capacity, is_active')
    .eq('is_active', true)
    .order('id', { ascending: true })

  if (error) {
    throw new Error(`Unable to load laboratories: ${error.message}`)
  }

  return data ?? []
}

/**
 * Fetches schedule records from `lab_schedules` for the selected weekday.
 */
export async function fetchSchedulesByWeekday(weekday) {
  if (!WEEKDAYS.includes(weekday)) {
    throw new Error(`Invalid weekday "${weekday}".`)
  }

  const { data, error } = await supabase
    .from('lab_schedules')
    .select('id, lab_id, weekday, start_time, end_time, course_code, subject_name, instructor, batch')
    .eq('weekday', weekday)
    .order('start_time', { ascending: true })

  if (error) {
    throw new Error(`Unable to load schedules for ${weekday}: ${error.message}`)
  }

  return data ?? []
}

/**
 * Fetches schedule records from `lab_schedules` for a specific laboratory ID.
 */
export async function fetchSchedulesByLab(labId) {
  const normalizedLabId = typeof labId === 'string' ? labId.trim() : ''
  if (!normalizedLabId) {
    throw new Error('A valid labId is required.')
  }

  const { data, error } = await supabase
    .from('lab_schedules')
    .select('id, lab_id, weekday, start_time, end_time, course_code, subject_name, instructor, batch')
    .eq('lab_id', normalizedLabId)
    .order('weekday', { ascending: true })
    .order('start_time', { ascending: true })

  if (error) {
    throw new Error(`Unable to load schedules for ${normalizedLabId}: ${error.message}`)
  }

  return data ?? []
}

/**
 * Fetches all schedule records from `lab_schedules` ordered by start time.
 */
export async function fetchAllSchedules() {
  const { data, error } = await supabase
    .from('lab_schedules')
    .select('id, lab_id, weekday, start_time, end_time, course_code, subject_name, instructor, batch')
    .order('start_time', { ascending: true })

  if (error) {
    throw new Error(`Unable to load schedules: ${error.message}`)
  }

  return data ?? []
}

export async function fetchLabAvailability({ weekday, startTime, endTime })
{
  if (!WEEKDAYS.includes(weekday))
  {
    throw new Error('Invalid weekday.')
  }

  validateLabSearch(weekday, startTime, endTime)

  const [laboratories, schedules] = await Promise.all([
    fetchLaboratories(),
    fetchSchedulesByWeekday(weekday),
  ])

  const availability = computeLabAvailability(
    laboratories,
    schedules,
    startTime,
    endTime
  )

  return {
    weekday,
    startTime,
    endTime,
    schedules,
    ...availability,
  }
}
/**
 * Converts a 24-hour time string ("HH:MM" or "HH:MM:SS") to minutes since midnight.
 * Returns null if the input is not valid.
 */
export function toMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(timeStr.trim())
  if (!match) return null

  const hours = Number.parseInt(match[1], 10)
  const minutes = Number.parseInt(match[2], 10)
  const seconds = match[3] ? Number.parseInt(match[3], 10) : 0
  return hours * 60 + minutes + seconds / 60
}

export function validateLabSearch(weekday, startTime, endTime)
{
  if (weekday === 'Sunday')
  {
    throw new Error('Laboratories are closed on Sundays.')
  }

  const startMinutes = toMinutes(startTime)
  const endMinutes = toMinutes(endTime)

  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes)
  {
    throw new Error('Please enter a valid time range.')
  }

  if (startMinutes < 510)
  {
    throw new Error('College labs are available from 8:30 AM.')
  }

  if (endMinutes > 990)
  {
    throw new Error('College labs close at 4:30 PM.')
  }

  return true
}

/**
 * Formats "HH:MM:SS" or "HH:MM" as "HH:MM".
 */
export function formatTimeShort(timeStr) {
  if (typeof timeStr !== 'string') return ''
  return timeStr.slice(0, 5)
}

/**
 * Returns true when half-open intervals [startA, endA) and [startB, endB) overlap.
 * Adjacent intervals (e.g. 09:00-10:00 and 10:00-11:00) do not conflict.
 */
export function hasTimeConflict(startA, endA, startB, endB) {
  const aStart = typeof startA === 'number' ? startA : toMinutes(startA)
  const aEnd = typeof endA === 'number' ? endA : toMinutes(endA)
  const bStart = typeof startB === 'number' ? startB : toMinutes(startB)
  const bEnd = typeof endB === 'number' ? endB : toMinutes(endB)

  if (aStart === null || aEnd === null || bStart === null || bEnd === null) {
    return false
  }
  return aStart < bEnd && aEnd > bStart
}

/**
 * Evaluates Available / Occupied status for each laboratory against weekday schedules.
 */
export function computeLabAvailability(laboratories, schedules, startTime, endTime) {
  const startMinutes = toMinutes(startTime)
  const endMinutes = toMinutes(endTime)
  const isValidRange =
    startMinutes !== null && endMinutes !== null && endMinutes > startMinutes

  const conflictsByLab = new Map()
  if (isValidRange) {
    for (const slot of schedules ?? []) {
      if (hasTimeConflict(startMinutes, endMinutes, slot.start_time, slot.end_time)) {
        const list = conflictsByLab.get(slot.lab_id) ?? []
        list.push(slot)
        conflictsByLab.set(slot.lab_id, list)
      }
    }
  }

  const evaluatedLabs = (laboratories ?? []).map((lab) => {
    const conflictingSchedules = conflictsByLab.get(lab.id) ?? []
    return {
      ...lab,
      status: conflictingSchedules.length > 0 ? 'Occupied' : 'Available',
      conflictingSchedules,
    }
  })

  const availableCount = evaluatedLabs.filter((lab) => lab.status === 'Available').length
  const occupiedCount = evaluatedLabs.length - availableCount

  return {
    isValidRange,
    labs: evaluatedLabs,
    availableCount,
    occupiedCount,
  }
}

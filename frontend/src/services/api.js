import { fetchLabAvailability } from './labService.js'

const API_URL = import.meta.env.VITE_API_URL

/**
 * Fetches availability from Express API when VITE_API_URL is set,
 * otherwise queries Supabase directly via labService.
 */
export async function fetchAvailability({
  weekday,
  startTime,
  endTime,
  search,
}) {
  if (!API_URL) {
    return fetchLabAvailability({ weekday, startTime, endTime })
  }

  const params = new URLSearchParams({
    weekday,
    startTime,
    endTime,
  })

  if (search) {
    params.set('search', search)
  }

  const response = await fetch(
    `${API_URL}/api/labs/availability?${params.toString()}`
  )

  if (!response.ok) {
    throw new Error('Unable to fetch laboratory availability.')
  }

  return response.json()
}

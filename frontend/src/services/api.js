
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export async function fetchAvailability({
    weekday,
    startTime,
    endTime,
    search,
}) {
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

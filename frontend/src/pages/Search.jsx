import { useEffect, useState } from 'react'
import {
  fetchLabAvailability,
  fetchLaboratories,
  WEEKDAYS,
} from '../services/labService'
import { formatTimeShort } from '../utils/time'
import './Search.css'

function Search() {
  const [laboratories, setLaboratories] = useState([])
  const [weekday, setWeekday] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [selectedLab, setSelectedLab] = useState('All')
  const [error, setError] = useState('')
  const [results, setResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let ignore = false

    async function loadLabs() {
      try {
        const data = await fetchLaboratories()
        if (!ignore) {
          setLaboratories(data)
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load laboratories.')
        }
      }
    }

    loadLabs()
    return () => {
      ignore = true
    }
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()

    if (!weekday || !startTime || !endTime) {
      setError('Please fill in all required fields.')
      return
    }

    if (startTime >= endTime) {
      setError('End time must be later than start time.')
      return
    }

    setError('')
    setLoading(true)
    setHasSearched(false)

    try {
      const data = await fetchLabAvailability({
        weekday,
        startTime,
        endTime,
      })

      const filteredLabs =
        selectedLab === 'All'
          ? data.labs
          : data.labs.filter((lab) => lab.id === selectedLab)

      setResults(filteredLabs)
      setHasSearched(true)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setWeekday('')
    setStartTime('')
    setEndTime('')
    setSelectedLab('All')
    setError('')
    setResults([])
    setHasSearched(false)
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <p>LABORATORY MANAGEMENT</p>
        <h1>Find Available Laboratories</h1>
        <span>
          Search for laboratories based on your preferred schedule.
        </span>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <div className="form-group">
          <label htmlFor="search-weekday">Weekday</label>
          <select
            id="search-weekday"
            name="weekday"
            value={weekday}
            onChange={(e) => setWeekday(e.target.value)}
          >
            <option value="">Select weekday</option>
            {WEEKDAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="search-lab">Laboratory (Optional)</label>
          <select
            id="search-lab"
            name="selectedLab"
            value={selectedLab}
            onChange={(e) => setSelectedLab(e.target.value)}
          >
            <option value="All">All Laboratories</option>
            {laboratories.map((lab) => (
              <option key={lab.id} value={lab.id}>
                {lab.id} — {lab.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="search-start-time">Start Time</label>
          <input
            id="search-start-time"
            name="startTime"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="search-end-time">End Time</label>
          <input
            id="search-end-time"
            name="endTime"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        {error && <p className="search-error">{error}</p>}

        <div className="button-group">
          <button
            className="search-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Search Availability'}
          </button>

          <button
            className="reset-button"
            type="button"
            onClick={handleReset}
          >
            Clear
          </button>
        </div>
      </form>

      {hasSearched && (
        <div className="results-section">
          <h2>Search Results</h2>

          {results.length > 0 ? (
            results.map((lab) => {
              const conflict = lab.conflictingSchedules?.[0]
              const details = [lab.id, lab.block, lab.floor].filter(Boolean)
              return (
                <div className="result-card" key={lab.id}>
                  <div>
                    <h3>{lab.name}</h3>
                    <p>{details.join(' • ')}</p>
                    {conflict && (
                      <p>
                        Conflict: {conflict.subject_name || conflict.course_code || 'Scheduled'} (
                        {formatTimeShort(conflict.start_time)}–{formatTimeShort(conflict.end_time)})
                      </p>
                    )}
                  </div>

                  <span
                    className={
                      lab.status === 'Available'
                        ? 'available-status'
                        : 'occupied-status'
                    }
                  >
                    {lab.status}
                  </span>
                </div>
              )
            })
          ) : (
            <p className="no-results">
              No laboratories found for your selected criteria.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default Search

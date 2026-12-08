
import { useState } from 'react'
import { fetchAvailability } from '../services/api'
import './Search.css'

function Search() {
  const [weekday, setWeekday] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [selectedLab, setSelectedLab] = useState('All')
  const [error, setError] = useState('')
  const [results, setResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)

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
      const data = await fetchAvailability({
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
    } catch (error) {
      setError(error.message || 'Something went wrong.')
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
          <label>Weekday</label>
          <select
            value={weekday}
            onChange={(e) => setWeekday(e.target.value)}
          >
            <option value="">Select weekday</option>
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
          </select>
        </div>

        <div className="form-group">
          <label>Laboratory (Optional)</label>
          <select
            value={selectedLab}
            onChange={(e) => setSelectedLab(e.target.value)}
          >
            <option value="All">All Laboratories</option>
            <option value="LAB01">Computer Lab 1</option>
            <option value="LAB02">Computer Lab 2</option>
            <option value="LAB03">AI & ML Lab</option>
            <option value="LAB04">Programming Lab</option>
            <option value="LAB05">Electronics Lab</option>
            <option value="LAB06">Data Science Lab</option>
          </select>
        </div>

        <div className="form-group">
          <label>Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>End Time</label>
          <input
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
            results.map((lab) => (
              <div className="result-card" key={lab.id}>
                <div>
                  <h3>{lab.name}</h3>
                  <p>
                    {lab.id} • {lab.block} • {lab.floor}
                  </p>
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
            ))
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

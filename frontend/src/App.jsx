import { useEffect, useMemo, useState } from 'react'
import './App.css'
import Search from './pages/Search'
import Timetable from './Timetable'
import {
  fetchAllSchedules,
  fetchLaboratories,
  WEEKDAYS,
} from './services/labService'
import { computeLabAvailability, formatTimeShort } from './utils/time'

const USAGE_DAYS = [
  { label: 'Mon', weekday: 'Monday' },
  { label: 'Tue', weekday: 'Tuesday' },
  { label: 'Wed', weekday: 'Wednesday' },
  { label: 'Thu', weekday: 'Thursday' },
  { label: 'Fri', weekday: 'Friday' },
  { label: 'Sat', weekday: 'Saturday' },
]

function App() {
  const [laboratories, setLaboratories] = useState([])
  const [schedules, setSchedules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  const [slotWeekday, setSlotWeekday] = useState('Monday')
  const [slotStartTime, setSlotStartTime] = useState('09:00')
  const [slotEndTime, setSlotEndTime] = useState('10:00')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [activePage, setActivePage] = useState('dashboard')

  useEffect(() => {
    let ignore = false

    async function loadDashboardData() {
      setLoading(true)
      setError('')
      try {
        const [labsData, schedulesData] = await Promise.all([
          fetchLaboratories(),
          fetchAllSchedules(),
        ])
        if (!ignore) {
          setLaboratories(labsData)
          setSchedules(schedulesData)
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load dashboard data from Supabase.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadDashboardData()
    return () => {
      ignore = true
    }
  }, [reloadCount])

  const daySchedules = useMemo(
    () => schedules.filter((slot) => slot.weekday === slotWeekday),
    [schedules, slotWeekday]
  )

  const availability = useMemo(
    () => computeLabAvailability(laboratories, daySchedules, slotStartTime, slotEndTime),
    [laboratories, daySchedules, slotStartTime, slotEndTime]
  )

  const weeklyUsage = useMemo(() => {
    const counts = new Map()
    for (const slot of schedules) {
      counts.set(slot.weekday, (counts.get(slot.weekday) ?? 0) + 1)
    }
    return USAGE_DAYS.map((entry) => ({
      day: entry.label,
      count: counts.get(entry.weekday) ?? 0,
    }))
  }, [schedules])

  const maxWeeklyUsage = useMemo(
    () => Math.max(1, ...weeklyUsage.map((item) => item.count)),
    [weeklyUsage]
  )

  const filteredLabs = useMemo(() => {
    const query = search.trim().toLowerCase()
    return availability.labs.filter((lab) => {
      const matchesSearch =
        !query ||
        lab.name.toLowerCase().includes(query) ||
        lab.id.toLowerCase().includes(query) ||
        lab.block.toLowerCase().includes(query)

      const matchesFilter = filter === 'All' || lab.status === filter
      return matchesSearch && matchesFilter
    })
  }, [availability.labs, search, filter])

  const availablePercent =
    laboratories.length > 0 && availability.isValidRange
      ? (availability.availableCount / laboratories.length) * 100
      : 0

  const showAllLaboratories = () => {
    setActivePage('dashboard')

    setTimeout(() => {
      document.getElementById('labs')?.scrollIntoView({
        behavior: 'smooth',
      })
    }, 0)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          Lab<span>Slot</span>
        </h2>
        <p className="menu-title">MENU</p>

        <nav>
          <a
            href="#dashboard"
            className={activePage === 'dashboard' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              setActivePage('dashboard')
            }}
          >
            ▦ Dashboard
          </a>

          <a
            href="#search"
            className={activePage === 'search' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              setActivePage('search')
            }}
          >
            ⌕ Search Availability
          </a>

          <a
            href="#labs"
            onClick={(e) => {
              e.preventDefault()
              showAllLaboratories()
            }}
          >
            ▤ All Laboratories
          </a>

          <a
            href="#schedule"
            className={activePage === 'timetable' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              setActivePage('timetable')
            }}
          >
            ⊞ Timetable
          </a>
        </nav>

        <div className="sidebar-bottom">
          <p>Laboratory Finder</p>
          <small>Find your space. Plan your work.</small>
        </div>
      </aside>

      <main className="main-content">
        {activePage === 'dashboard' ? (
          <>
            <header className="topbar">
              <div>
                <p className="welcome">LABORATORY MANAGEMENT</p>
                <h1>Dashboard</h1>
              </div>
              <div className="profile">S</div>
            </header>

            <section className="intro">
              <div>
                <h2>Welcome to LabSlot</h2>
                <p>Find and check live laboratory availability from Supabase.</p>
              </div>
            </section>

            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setReloadCount((count) => count + 1)}
                >
                  Retry
                </button>
              </div>
            )}

            <section className="stats">
              <div className="stat-card">
                <div className="stat-icon purple">▦</div>
                <p>Total Laboratories</p>
                <h2>{loading ? '—' : laboratories.length}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <p>Available Labs</p>
                <h2>
                  {loading || !availability.isValidRange
                    ? '—'
                    : availability.availableCount}
                </h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">⊞</div>
                <p>Occupied Labs</p>
                <h2>
                  {loading || !availability.isValidRange
                    ? '—'
                    : availability.occupiedCount}
                </h2>
              </div>
            </section>

            <section className="charts-section">
              <div className="chart-card">
                <div className="chart-heading">
                  <div>
                    <h2>Weekly Lab Usage</h2>
                    <p>Scheduled sessions per day</p>
                  </div>
                  <span className="chart-label">{schedules.length} Total Slots</span>
                </div>

                <div className="bar-chart">
                  {weeklyUsage.map((item) => (
                    <div className="bar-item" key={item.day}>
                      <span className="bar-value">{item.count}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            height: `${(item.count / maxWeeklyUsage) * 100}%`,
                          }}
                        ></div>
                      </div>
                      <span className="bar-day">{item.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="chart-card availability-chart">
                <div className="chart-heading">
                  <div>
                    <h2>Lab Availability</h2>
                    <p>
                      {slotWeekday} ({slotStartTime} – {slotEndTime})
                    </p>
                  </div>
                </div>

                <div className="availability-content">
                  <div
                    className="donut-chart"
                    style={{
                      background: `conic-gradient(#91a994 0% ${availablePercent}%, #d8b99e ${availablePercent}% 100%)`,
                    }}
                  >
                    <div className="donut-center">
                      <strong>{laboratories.length}</strong>
                      <span>Total Labs</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    <p>
                      <span className="legend-dot available-dot"></span>
                      Available{' '}
                      <strong>
                        {availability.isValidRange ? availability.availableCount : '—'}
                      </strong>
                    </p>
                    <p>
                      <span className="legend-dot occupied-dot"></span>
                      Occupied{' '}
                      <strong>
                        {availability.isValidRange ? availability.occupiedCount : '—'}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="labs-section" id="labs">
              <div className="section-heading">
                <div>
                  <h2>Laboratories</h2>
                  <p>
                    Availability for <strong>{slotWeekday}</strong> ({slotStartTime} –{' '}
                    {slotEndTime})
                  </p>
                </div>
                <span className="lab-count">{filteredLabs.length} Laboratories</span>
              </div>

              <div className="slot-controls">
                <label className="control-field" htmlFor="dashboard-weekday">
                  <span>Weekday</span>
                  <select
                    id="dashboard-weekday"
                    name="weekday"
                    value={slotWeekday}
                    onChange={(e) => setSlotWeekday(e.target.value)}
                    aria-label="Dashboard Weekday"
                  >
                    {WEEKDAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="control-field" htmlFor="dashboard-start-time">
                  <span>Start Time</span>
                  <input
                    id="dashboard-start-time"
                    name="startTime"
                    type="time"
                    value={slotStartTime}
                    onChange={(e) => setSlotStartTime(e.target.value)}
                    aria-label="Dashboard Start Time"
                  />
                </label>

                <label className="control-field" htmlFor="dashboard-end-time">
                  <span>End Time</span>
                  <input
                    id="dashboard-end-time"
                    name="endTime"
                    type="time"
                    value={slotEndTime}
                    onChange={(e) => setSlotEndTime(e.target.value)}
                    aria-label="Dashboard End Time"
                  />
                </label>
              </div>

              {!availability.isValidRange && (
                <p className="range-warning" role="status">
                  End time must be later than start time to check availability.
                </p>
              )}

              <div className="lab-controls">
                <input
                  id="dashboard-lab-search"
                  name="search"
                  type="text"
                  placeholder="Search by lab name, ID, or block..."
                  aria-label="Search laboratories"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  id="dashboard-status-filter"
                  name="statusFilter"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  aria-label="Status Filter"
                >
                  <option value="All">All Labs</option>
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                </select>
              </div>

              {loading ? (
                <p className="loading-state">Loading laboratories from Supabase...</p>
              ) : (
                <div className="lab-grid">
                  {filteredLabs.length > 0 ? (
                    filteredLabs.map((lab) => {
                      const conflict = lab.conflictingSchedules[0]
                      return (
                        <div className="lab-card" key={lab.id}>
                          <div className="lab-card-top">
                            <span className="lab-symbol">▦</span>
                            <span className={`status ${lab.status.toLowerCase()}`}>
                              {lab.status}
                            </span>
                          </div>

                          <p className="lab-id">{lab.id}</p>
                          <h3>{lab.name}</h3>
                          <p className="lab-block">
                            {lab.block}
                            {lab.floor ? ` · ${lab.floor}` : ''}
                            {lab.capacity ? ` · ${lab.capacity} seats` : ''}
                          </p>

                          <div className="card-footer">
                            <span>
                              {conflict
                                ? conflict.subject_name ||
                                  conflict.course_code ||
                                  'Occupied slot'
                                : 'Slot status'}
                            </span>
                            <strong>
                              {conflict
                                ? `${formatTimeShort(conflict.start_time)}–${formatTimeShort(conflict.end_time)}`
                                : lab.status}
                            </strong>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="no-results">No laboratories found.</p>
                  )}
                </div>
              )}
            </section>
          </>
        ) : activePage === 'search' ? (
          <Search />
        ) : (
          <Timetable />
        )}

        <footer>© 2026 LabSlot | Laboratory Availability Finder</footer>
      </main>
    </div>
  )
}

export default App

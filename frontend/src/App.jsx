
import { useState } from 'react'
import './App.css'
import Timetable from './Timetable'

const labs = [
  { id: 'LAB01', name: 'Computer Lab 1', block: 'Block A', status: 'Available' },
  { id: 'LAB02', name: 'Computer Lab 2', block: 'Block A', status: 'Occupied' },
  { id: 'LAB03', name: 'AI & ML Lab', block: 'Block B', status: 'Available' },
  { id: 'LAB04', name: 'Programming Lab', block: 'Block B', status: 'Occupied' },
  { id: 'LAB05', name: 'Electronics Lab', block: 'Block C', status: 'Available' },
  { id: 'LAB06', name: 'Data Science Lab', block: 'Block C', status: 'Available' },
]

function App() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [activePage, setActivePage] = useState('dashboard')

  const available = labs.filter(lab => lab.status === 'Available').length
  const occupied = labs.filter(lab => lab.status === 'Occupied').length

  const filteredLabs = labs.filter(lab => {
    const matchesSearch =
      lab.name.toLowerCase().includes(search.toLowerCase()) ||
      lab.id.toLowerCase().includes(search.toLowerCase())

    const matchesFilter = filter === 'All' || lab.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">Lab<span>Slot</span></h2>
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
            href="#labs"
            onClick={(e) => {
              e.preventDefault()
              setActivePage('dashboard')
              setTimeout(() => {
                document.getElementById('labs')?.scrollIntoView({ behavior: 'smooth' })
              }, 0)
            }}
          >
            ▣ All Laboratories
          </a>

          <a
            href="#schedule"
            className={activePage === 'timetable' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              setActivePage('timetable')
            }}
          >
            ◷ Timetable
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
                <h2>Welcome to LabSlot 👋</h2>
                <p>Find and check laboratory availability at a glance.</p>
              </div>
            </section>

            <section className="stats">
              <div className="stat-card">
                <div className="stat-icon purple">▦</div>
                <p>Total Laboratories</p>
                <h2>{labs.length}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <p>Available Labs</p>
                <h2>{available}</h2>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <p>Occupied Labs</p>
                <h2>{occupied}</h2>
              </div>
            </section>

            {/* Dashboard Graphs */}
            <section className="charts-section">

              <div className="chart-card">
                <div className="chart-heading">
                  <div>
                    <h2>Weekly Lab Usage</h2>
                    <p>Scheduled sessions per day</p>
                  </div>
                  <span className="chart-label">This Week</span>
                </div>

                <div className="bar-chart">
                  {[
                    { day: 'Mon', count: 3 },
                    { day: 'Tue', count: 2 },
                    { day: 'Wed', count: 2 },
                    { day: 'Thu', count: 2 },
                    { day: 'Fri', count: 2 },
                    { day: 'Sat', count: 1 },
                  ].map(item => (
                    <div className="bar-item" key={item.day}>
                      <span className="bar-value">{item.count}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ height: `${(item.count / 3) * 100}%` }}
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
                    <p>Current demo status</p>
                  </div>
                </div>

                <div className="availability-content">
                  <div
                    className="donut-chart"
                    style={{
                      background: `conic-gradient(#91a994 0% ${(available / labs.length) * 100}%, #d8b99e ${(available / labs.length) * 100}% 100%)`
                    }}
                  >
                    <div className="donut-center">
                      <strong>{labs.length}</strong>
                      <span>Total Labs</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    <p>
                      <span className="legend-dot available-dot"></span>
                      Available <strong>{available}</strong>
                    </p>
                    <p>
                      <span className="legend-dot occupied-dot"></span>
                      Occupied <strong>{occupied}</strong>
                    </p>
                  </div>
                </div>
              </div>

            </section>


            <section className="labs-section" id="labs">
              <div className="section-heading">
                <div>
                  <h2>Laboratories</h2>
                  <p>Overview of all campus laboratories</p>
                </div>
                <span className="lab-count">
                  {filteredLabs.length} Laboratories
                </span>
              </div>

              <div className="lab-controls">
                <input
                  type="text"
                  placeholder="Search by lab name or ID..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <select
                  value={filter}
                  onChange={e => setFilter(e.target.value)}
                >
                  <option value="All">All Labs</option>
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                </select>
              </div>

              <div className="lab-grid">
                {filteredLabs.length > 0 ? (
                  filteredLabs.map(lab => (
                    <div className="lab-card" key={lab.id}>
                      <div className="lab-card-top">
                        <span className="lab-symbol">⌘</span>
                        <span className={`status ${lab.status.toLowerCase()}`}>
                          {lab.status}
                        </span>
                      </div>

                      <p className="lab-id">{lab.id}</p>
                      <h3>{lab.name}</h3>
                      <p className="lab-block">{lab.block}</p>

                      <div className="card-footer">
                        <span>Laboratory status</span>
                        <strong>{lab.status}</strong>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-results">No laboratories found.</p>
                )}
              </div>
            </section>
            
            {/* Dashboard Graphs */}
            <section className="charts-section">

              <div className="chart-card">
                <div className="chart-heading">
                  <div>
                    <h2>Weekly Lab Usage</h2>
                    <p>Scheduled sessions per day</p>
                  </div>
                  <span className="chart-label">This Week</span>
                </div>

                <div className="bar-chart">
                  {[
                    { day: 'Mon', count: 3 },
                    { day: 'Tue', count: 2 },
                    { day: 'Wed', count: 2 },
                    { day: 'Thu', count: 2 },
                    { day: 'Fri', count: 2 },
                    { day: 'Sat', count: 1 },
                  ].map(item => (
                    <div className="bar-item" key={item.day}>
                      <span className="bar-value">{item.count}</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ height: `${(item.count / 3) * 100}%` }}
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
                    <p>Current demo status</p>
                  </div>
                </div>

                <div className="availability-content">
                  <div
                    className="donut-chart"
                    style={{
                      background: `conic-gradient(#91a994 0% ${(available / labs.length) * 100}%, #d8b99e ${(available / labs.length) * 100}% 100%)`
                    }}
                  >
                    <div className="donut-center">
                      <strong>{labs.length}</strong>
                      <span>Total Labs</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    <p>
                      <span className="legend-dot available-dot"></span>
                      Available <strong>{available}</strong>
                    </p>
                    <p>
                      <span className="legend-dot occupied-dot"></span>
                      Occupied <strong>{occupied}</strong>
                    </p>
                  </div>
                </div>
              </div>

            </section>

          </>
        ) : (
          <Timetable />
        )}

        <footer>© 2026 LabSlot | Laboratory Availability Finder</footer>
      </main>
    </div>
  )
}

export default App

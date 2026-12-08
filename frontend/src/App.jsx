
import { useState } from 'react'
import './App.css'
import Search from './pages/Search'

const labs = [
  { id: 'LAB01', name: 'Computer Lab 1', block: 'Block A', status: 'Available' },
  { id: 'LAB02', name: 'Computer Lab 2', block: 'Block A', status: 'Occupied' },
  { id: 'LAB03', name: 'AI & ML Lab', block: 'Block B', status: 'Available' },
  { id: 'LAB04', name: 'Programming Lab', block: 'Block B', status: 'Occupied' },
  { id: 'LAB05', name: 'Electronics Lab', block: 'Block C', status: 'Available' },
  { id: 'LAB06', name: 'Data Science Lab', block: 'Block C', status: 'Available' },
]

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const available = labs.filter(lab => lab.status === 'Available').length
  const occupied = labs.filter(lab => lab.status === 'Occupied').length
  const availabilityPercentage = Math.round((available / labs.length) * 100)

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
            className={currentPage === 'dashboard' ? 'active' : ''}
            onClick={() => setCurrentPage('dashboard')}
          >
            ▦ Dashboard
          </a>

          <a
            href="#search"
            className={currentPage === 'search' ? 'active' : ''}
            onClick={() => setCurrentPage('search')}
          >
            ⌕ Search Availability
          </a>

          <a
            href="#labs"
            onClick={() => setCurrentPage('dashboard')}
          >
            All Laboratories
          </a>
          <a href="#schedule">◷ Timetable</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Laboratory Finder</p>
          <small>Find your space. Plan your work.</small>
        </div>
      </aside>

      {currentPage === 'dashboard' ? (
        <main className="main-content" id="dashboard">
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

          <section className="availability-overview">
            <p>Overall Lab Availability</p>
            <h2>{availabilityPercentage}% Available</h2>

            <div className="availability-bar">
              <div
                className="availability-fill"
                style={{ width: `${availabilityPercentage}%` }}
              ></div>
            </div>

            <small>{available} out of {labs.length} laboratories are available</small>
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

          <section className="labs-section" id="labs">
            <div className="section-heading">
              <div>
                <h2>Laboratories</h2>
                <p>Overview of all campus laboratories</p>
              </div>
              <span className="lab-count">{filteredLabs.length} Laboratories</span>
            </div>

            <div className="lab-controls">
              <input
                type="text"
                placeholder="Search by lab name or ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select value={filter} onChange={e => setFilter(e.target.value)}>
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
                        {lab.status === 'Available' ? '✓ Available' : '● Occupied'}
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

          <footer>© 2026 LabSlot | Laboratory Availability Finder</footer>
        </main>
      ) : (
        <main className="main-content">
          <Search />
        </main>
      )}
    </div>
  )
}

export default App

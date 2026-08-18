import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { routeStops } from '../data/spots'

export default function Home() {
  const navigate = useNavigate()
  const [listCreated, setListCreated] = useState(false)

  return (
    <>
      <section className="hero" id="home">
        <div className="hero-content">
          <p className="hero-kicker">Tonight is for street eats</p>
          <h1>Find the loud, local, late-night plates.</h1>
          <p className="hero-copy">
            Drop a neighborhood, pick a vibe, and map the best bites in minutes.
            Built for people who eat first and plan later.
          </p>
          <div className="search-bar" role="search">
            <input
              type="text"
              placeholder="Search neighborhoods or cravings"
              aria-label="Search neighborhoods or cravings"
            />
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate('/explore')}
            >
              Find food
            </button>
          </div>
          <div className="hero-stats">
            <div>
              <p className="stat-value">42</p>
              <p className="stat-label">Open right now</p>
            </div>
            <div>
              <p className="stat-value">12</p>
              <p className="stat-label">Late-night picks</p>
            </div>
            <div>
              <p className="stat-value">4.8</p>
              <p className="stat-label">Average rating</p>
            </div>
          </div>
        </div>

        <div className="hero-panel">
          <div className="panel-top">
            <p className="panel-title">Tonight's route</p>
            <p className="panel-subtitle">3 stops, 2.4 miles</p>
          </div>
          <div className="panel-list">
            {routeStops.map((stop) => (
              <div className="panel-item" key={stop.name}>
                <span className="panel-time">{stop.time}</span>
                <div>
                  <p className="panel-name">{stop.name}</p>
                  <p className="panel-meta">{stop.note}</p>
                </div>
              </div>
            ))}
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={() => navigate('/details/neon-tacos')}
          >
            Start route
          </button>
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>Build your food trail</h2>
          <p>Save spots, map a route, and keep the street food story rolling.</p>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={() => setListCreated(true)}
        >
          {listCreated ? 'List created' : 'Create a list'}
        </button>
      </section>
    </>
  )
}

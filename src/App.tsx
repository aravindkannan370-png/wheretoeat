import { useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import Details from './pages/Details'
import Explore from './pages/Explore'
import ExploreShell from './pages/ExploreShell'
import HotelDetails from './pages/HotelDetails'
import Hotels from './pages/Hotels'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import RestaurantDetails from './pages/RestaurantDetails'

function App() {
  const [saved, setSaved] = useState(false)

  return (
    <BrowserRouter>
      <div className="app">
        <header className="top-bar">
          <div className="brand">
            <span className="brand-mark">WT</span>
            <div>
              <p className="brand-title">Where To Eat</p>
              <p className="brand-subtitle">Street food radar</p>
            </div>
          </div>
          <nav className="nav">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
              Home
            </NavLink>
            <NavLink
              to="/explore"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Explore
            </NavLink>
            <NavLink
              to="/details"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Details
            </NavLink>
            <NavLink
              to="/hotels"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Hotels
            </NavLink>
          </nav>
          <button
            className="ghost-button"
            type="button"
            onClick={() => setSaved((prev) => !prev)}
          >
            {saved ? 'Saved' : 'Save spots'}
          </button>
        </header>

        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/details" element={<Details />} />
            <Route path="/details/:slug" element={<Details />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/hotels/:id" element={<HotelDetails />} />
            <Route path="/restaurants/:id" element={<RestaurantDetails />} />
            <Route path="/all" element={<ExploreShell />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>Where To Eat - built for hungry nights.</p>
          <div className="footer-links">
            <span>Help</span>
            <span>Submit a spot</span>
            <span>Privacy</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App

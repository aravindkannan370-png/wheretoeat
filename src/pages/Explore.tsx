import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

type Place = {
  place_id: string
  name: string
  rating?: number
  user_ratings_total?: number
  vicinity?: string
  formatted_address?: string
  lat?: number | null
  lon?: number | null
  tags?: Record<string, string>
}

export default function Explore() {
  const navigate = useNavigate()

  const [regionInput, setRegionInput] = useState('Kochi, Kerala')
  const [region, setRegion] = useState('Kochi, Kerala')
  const [restaurants, setRestaurants] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function fetchPlaces(regionQuery: string) {
    const response = await fetch(
      `/api/restaurants?region=${encodeURIComponent(regionQuery)}`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch restaurants')
    }

    return (data.results || []) as Place[]
  }

  async function handleSearch(event: React.FormEvent) {
    event.preventDefault()

    if (!regionInput.trim()) return

    setLoading(true)
    setError('')

    try {
      const regionQuery = regionInput.trim()

      setRegion(regionQuery)

      const results = await fetchPlaces(regionQuery)

      setRestaurants(results)
    } catch (err) {
      console.error('Restaurant search error:', err)

      setRestaurants([])
      setError('OpenStreetMap is busy. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="explore" id="explore">
      <div className="section-header">
        <div>
          <p className="section-kicker">Explore</p>
          <h2>Live OpenStreetMap results</h2>
        </div>
      </div>

      <div className="live-panel">
        <div className="live-card">
          <div className="live-header">
            <div>
              <p className="section-kicker">Live data</p>

              <h3>Restaurants in {region}</h3>
            </div>

            <form className="live-search" onSubmit={handleSearch}>
              <input
                type="text"
                value={regionInput}
                onChange={(event) => setRegionInput(event.target.value)}
                placeholder="Enter a city or region"
                aria-label="Enter a city or region"
              />

              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Loading' : 'Search'}
              </button>
            </form>
          </div>

          {error ? (
            <p className="live-error">
              {error}
            </p>
          ) : null}

          <div className="live-list">
            {restaurants.length === 0 && !loading && !error ? (
              <p className="live-empty">
                No restaurants yet. Run a search.
              </p>
            ) : null}

            {loading ? (
              <p className="live-empty">
                Finding restaurants...
              </p>
            ) : null}

            {restaurants.map((place) => (
              <div
                key={place.place_id}
                className="live-item"
                onClick={() =>
                  navigate(`/restaurants/${place.place_id}`, {
                    state: {
                      restaurant: place,
                      region,
                    },
                  })
                }
              >
                <div>
                  <p className="live-title">
                    {place.name}
                  </p>

                  <p className="live-meta">
                    {place.vicinity ||
                      place.formatted_address ||
                      'Location unknown'}
                  </p>
                </div>

                <span className="live-rating">
                  {place.rating
                    ? place.rating.toFixed(1)
                    : '--'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
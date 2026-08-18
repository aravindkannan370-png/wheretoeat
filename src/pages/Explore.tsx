import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

type Place = {
  place_id: string
  name: string
  rating?: number | null
  user_ratings_total?: number | null
  vicinity?: string
  formatted_address?: string
  lat?: number | null
  lon?: number | null
  tags?: Record<string, string>
}

export default function Explore() {
  const navigate = useNavigate()

  const [regionInput, setRegionInput] = useState('Kochi')
  const [region, setRegion] = useState('Kochi')
  const [restaurants, setRestaurants] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function fetchPlaces(regionQuery: string): Promise<Place[]> {
    const response = await fetch(
      `/.netlify/functions/restaurants?region=${encodeURIComponent(
        regionQuery
      )}`
    )

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()

    if (!data || !Array.isArray(data.results)) {
      throw new Error('Invalid restaurant API response')
    }

    return data.results as Place[]
  }

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const regionQuery = regionInput.trim()

    if (!regionQuery) {
      return
    }

    setLoading(true)
    setError('')
    setRestaurants([])

    try {
      const results = await fetchPlaces(regionQuery)

      setRegion(regionQuery)
      setRestaurants(results)
    } catch (err) {
      console.error('Restaurant search failed:', err)

      setError(
        'Unable to load restaurants right now. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleRestaurantClick(place: Place) {
    navigate(`/restaurants/${place.place_id}`, {
      state: {
        restaurant: place,
        region,
      },
    })
  }

  return (
    <section className="explore" id="explore">
      <div className="section-header">
        <div>
          <p className="section-kicker">Explore</p>
          <h2>Live restaurant results</h2>
        </div>
      </div>

      <div className="live-panel">
        <div className="live-card">
          <div className="live-header">
            <div>
              <p className="section-kicker">Live data</p>

              <h3>
                Restaurants in {region}
              </h3>
            </div>

            <form
              className="live-search"
              onSubmit={handleSearch}
            >
              <input
                type="text"
                value={regionInput}
                onChange={(event) =>
                  setRegionInput(event.target.value)
                }
                placeholder="Enter a city or region"
                aria-label="Enter a city or region"
              />

              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Search'}
              </button>
            </form>
          </div>

          {error ? (
            <p className="live-error">
              {error}
            </p>
          ) : null}

          <div className="live-list">
            {loading ? (
              <p className="live-empty">
                Finding restaurants in {regionInput}...
              </p>
            ) : null}

            {!loading &&
            !error &&
            restaurants.length === 0 ? (
              <p className="live-empty">
                Search for a city or region to find restaurants.
              </p>
            ) : null}

            {!loading &&
              restaurants.map((place) => (
                <div
                  key={place.place_id}
                  className="live-item"
                  onClick={() =>
                    handleRestaurantClick(place)
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      handleRestaurantClick(place)
                    }
                  }}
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

                    {place.tags?.cuisine ? (
                      <p className="live-meta">
                        Cuisine: {place.tags.cuisine}
                      </p>
                    ) : null}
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
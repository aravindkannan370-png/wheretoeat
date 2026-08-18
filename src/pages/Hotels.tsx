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

export default function Hotels() {
  const [regionInput, setRegionInput] = useState('Kochi, Kerala')
  const [region, setRegion] = useState('Kochi, Kerala')
  const [hotels, setHotels] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function fetchHotels(regionQuery: string) {
    // Geocode region
    const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(regionQuery)}&format=json&limit=1`)
    const geoData = await geoRes.json()
    if (!geoData || geoData.length === 0) throw new Error('Region not found')
    
    const lat = parseFloat(geoData[0].lat)
    const lon = parseFloat(geoData[0].lon)
    
    // Fetch hotels with fallback endpoints
    const query = `[out:json][timeout:25];(node["amenity"="restaurant"](around:15000,${lat},${lon});way["amenity"="restaurant"](around:15000,${lat},${lon}););out center 100;`
    const endpoints = [
      'https://overpass.kumi.systems/api/interpreter',
      'https://overpass-api.de/api/interpreter',
      'https://overpass.openstreetmap.fr/api/interpreter'
    ]
    
    let overpassData = null
    for (const endpoint of endpoints) {
      try {
        const overpassRes = await fetch(`${endpoint}?data=${encodeURIComponent(query)}`, {
          signal: AbortSignal.timeout(10000)
        })
        if (overpassRes.ok) {
          overpassData = await overpassRes.json()
          break
        }
      } catch (err) {
        continue
      }
    }
    
    if (!overpassData) throw new Error('All servers are busy. Please try again.')
    
    const results = (overpassData.elements || []).map((el: any) => ({
      place_id: `osm_${el.type}_${el.id}`,
      name: el.tags?.name || 'Unnamed',
      vicinity: el.tags?.['addr:street'] || el.tags?.['addr:city'] || '',
      formatted_address: [el.tags?.['addr:street'], el.tags?.['addr:city']].filter(Boolean).join(', '),
      lat: el.lat || el.center?.lat || null,
      lon: el.lon || el.center?.lon || null,
      tags: el.tags || {}
    }))
    
    return results as Place[]
  }

  async function handleSearch(event: React.FormEvent) {
    event.preventDefault()
    if (!regionInput.trim()) return

    setLoading(true)
    setError('')
    try {
      const regionQuery = regionInput.trim()
      setRegion(regionQuery)
      const results = await fetchHotels(regionQuery)
      setHotels(results)
    } catch (err) {
      setError('OpenStreetMap is busy. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="explore" id="hotels">
      <div className="section-header">
        <div>
          <p className="section-kicker">Hotels</p>
          <h2>Hotels in {region}</h2>
        </div>
      </div>

      <div className="live-panel">
        <div className="live-card">
          <div className="live-header">
            <div>
              <p className="section-kicker">Search</p>
              <h3>Find places to stay</h3>
            </div>
            <form className="live-search" onSubmit={handleSearch}>
              <input
                type="text"
                value={regionInput}
                onChange={(event) => setRegionInput(event.target.value)}
                placeholder="Enter a city or region"
                aria-label="Enter a city or region"
              />
              <button className="primary-button" type="submit" disabled={loading}>
                {loading ? 'Loading' : 'Search'}
              </button>
            </form>
          </div>

          {error ? <p className="live-error">{error}</p> : null}

          <div className="live-list">
            {hotels.length === 0 && !loading ? (
              <p className="live-empty">No hotels yet. Run a search.</p>
            ) : null}
            {hotels.map((place) => (
              <button
                key={place.place_id}
                className="live-item"
                type="button"
                onClick={() =>
                  navigate(`/hotels/${place.place_id}`, {
                    state: { hotel: place, region },
                  })
                }
              >
                <div>
                  <p className="live-title">{place.name}</p>
                  <p className="live-meta">
                    {place.vicinity || place.formatted_address || 'Location unknown'}
                  </p>
                </div>
                <span className="live-rating">
                  {place.rating ? place.rating.toFixed(1) : '--'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

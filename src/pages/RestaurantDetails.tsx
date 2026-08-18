import { useLocation, useNavigate } from 'react-router-dom'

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

type LocationState = {
  restaurant?: Place
  region?: string
}

export default function RestaurantDetails() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state || {}) as LocationState
  const restaurant = state.restaurant
  const region = state.region

  const tagEntries = restaurant?.tags ? Object.entries(restaurant.tags) : []
  const hasMap = restaurant?.lat != null && restaurant?.lon != null
  const mapLat = restaurant?.lat ?? 0
  const mapLon = restaurant?.lon ?? 0
  const bboxOffset = 0.01
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${
    mapLon - bboxOffset
  },${mapLat - bboxOffset},${mapLon + bboxOffset},${mapLat + bboxOffset}&marker=${mapLat},${mapLon}`

  if (!restaurant) {
    return (
      <section className="hotel-details">
        <div className="details-card">
          <p className="section-kicker">Restaurant details</p>
          <h2>No restaurant selected</h2>
          <p className="hero-copy">
            Go back to Explore and choose a restaurant to view details.
          </p>
          <button className="primary-button" type="button" onClick={() => navigate('/explore')}>
            Back to Explore
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="hotel-details">
      <div className="section-header">
        <div>
          <p className="section-kicker">Restaurant details</p>
          <h2>{restaurant.name}</h2>
        </div>
        <button className="ghost-button" type="button" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      <div className="details-grid">
        <div className="details-card">
          <p className="details-title">Location</p>
          <div className="details-hours">
            <div>
              <p className="details-label">Address</p>
              <p className="details-value">
                {restaurant.formatted_address || 'Location unknown'}
              </p>
            </div>
            <div>
              <p className="details-label">Nearby area</p>
              <p className="details-value">
                {restaurant.vicinity || region || 'Unknown area'}
              </p>
            </div>
          </div>
        </div>
        <div className="details-card">
          <p className="details-title">Ratings</p>
          <div className="details-hours">
            <div>
              <p className="details-label">Score</p>
              <p className="details-value">
                {restaurant.rating ? restaurant.rating.toFixed(1) : 'Not rated'}
              </p>
            </div>
            <div>
              <p className="details-label">Reviews</p>
              <p className="details-value">
                {restaurant.user_ratings_total ?? 'Not available'}
              </p>
            </div>
          </div>
        </div>
        <div className="details-card">
          <p className="details-title">Tags</p>
          {tagEntries.length === 0 ? (
            <p className="hero-copy">No extra details provided by OpenStreetMap.</p>
          ) : (
            <div className="details-hours">
              {tagEntries.map(([key, value]) => (
                <div key={key}>
                  <p className="details-label">{key}</p>
                  <p className="details-value">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        {hasMap ? (
          <div className="details-card map-card">
            <p className="details-title">Map</p>
            <div className="map-embed">
              <iframe
                title="Restaurant map"
                src={mapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

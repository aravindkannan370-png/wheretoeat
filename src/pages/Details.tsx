import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { spots } from '../data/spots'

export default function Details() {
  const { slug } = useParams()
  const spot = useMemo(
    () => spots.find((item) => item.slug === slug) ?? spots[3],
    [slug],
  )
  const [added, setAdded] = useState(false)

  return (
    <section className="details" id="details">
      <div className="section-header">
        <div>
          <p className="section-kicker">Details</p>
          <h2>Spotlight: {spot.name}</h2>
        </div>
        <button
          className="primary-button"
          type="button"
          onClick={() => setAdded((prev) => !prev)}
        >
          {added ? 'Added to route' : 'Add to route'}
        </button>
      </div>

      <div className="details-grid">
        <div className="details-card">
          <p className="details-title">Why it hits</p>
          <ul>
            {spot.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="details-hours">
            <div>
              <p className="details-label">Hours</p>
              <p className="details-value">{spot.hours}</p>
            </div>
            <div>
              <p className="details-label">Best order</p>
              <p className="details-value">{spot.bestOrder}</p>
            </div>
          </div>
        </div>
        <div className="details-card map-card">
          <p className="details-title">Map view</p>
          <div className="map-embed">
            <iframe
              title="Kerala map"
              src="https://maps.google.com/maps?q=Kerala&t=&z=11&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <div className="map-actions">
            <button className="ghost-button" type="button">
              Share
            </button>
            <button className="ghost-button" type="button">
              Save
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

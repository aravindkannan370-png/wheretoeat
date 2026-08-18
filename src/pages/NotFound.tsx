import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="not-found">
      <p className="section-kicker">Lost in the night market</p>
      <h2>That route does not exist.</h2>
      <Link className="primary-button" to="/">
        Back to home
      </Link>
    </section>
  )
}

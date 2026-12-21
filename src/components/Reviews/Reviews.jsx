import { useEffect, useState } from 'react'
import './Reviews.css'
import Reveal from '../Reveal/Reveal'
import { DEFAULT_REVIEWS, loadReviews } from '../../services/reviews'

const MAX_TAGS = 4

function Stars() {
  return (
    <span className="rv-stars" role="img" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 10 10" aria-hidden="true" shapeRendering="crispEdges">
          {/* estrela pixelada */}
          <path d="M4 0h2v3h4v2H8v1h1v4H7V9H6V8H4v1H3v1H1V6h1V5H0V3h4z" />
        </svg>
      ))}
    </span>
  )
}

function ReviewCard({ review, index }) {
  const name = review.name || 'Client'
  const tags = review.tags ?? []
  const extraTags = tags.length - MAX_TAGS
  return (
    <Reveal as="li" className="rv-card" delay={(index % 3) * 90}>
      <div className="rv-top">
        {review.avatar
          ? <img className="rv-avatar" src={review.avatar} alt="" loading="lazy" />
          : <span className="rv-avatar rv-avatar--initial" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
        <span className="rv-who">
          <span className="rv-name">{name}</span>
          <span className="rv-date">{review.date}</span>
        </span>
        <Stars />
      </div>

      {review.text && <blockquote className="rv-text">{review.text}</blockquote>}

      {tags.length > 0 && (
        <ul className="rv-tags" aria-label="Highlights">
          {tags.slice(0, MAX_TAGS).map(t => <li key={t}>{t}</li>)}
          {extraTags > 0 && <li className="rv-tags-more">+{extraTags}</li>}
        </ul>
      )}
    </Reveal>
  )
}

export default function Reviews() {
  // começa com a lista padrão (igual ao HTML do prerender) e troca pela salva
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS)

  useEffect(() => {
    let active = true
    loadReviews()
      .then(items => { if (active) setReviews(items) })
      .catch(err => console.warn('[reviews] load failed', err))
    return () => { active = false }
  }, [])

  if (reviews.length === 0) return null

  return (
    <section id="reviews" className="rv-section" aria-labelledby="rv-title">
      <div className="rv-inner">
        <div className="rv-head">
          <Reveal as="h2" variant="text" id="rv-title">Reviews</Reveal>
        </div>
        <ul className="rv-grid">
          {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
        </ul>
      </div>
    </section>
  )
}

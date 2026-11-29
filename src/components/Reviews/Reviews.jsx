import './Reviews.css'
import Reveal from '../Reveal/Reveal'

/*
 * Reviews reais de clientes, copiadas como foram escritas.
 * - avatar: troque `null` pela URL da foto de perfil quando tiver.
 * - name: `null` quando o nome não aparecia no print (mostra "Client").
 * Ordem: da mais recente para a mais antiga.
 */
const REVIEWS = [
  { name: 'yokasiri', avatar: null, date: 'Nov 2026', text: '', tags: [] },
  {
    name: 'ZighJace', avatar: null, date: 'Oct 2026',
    text: 'Absolutely will be coming back! I gave what I wanted and they were able to bring what I wanted to life',
    tags: ['Clear communication', 'Proactive updates', 'Very responsive', 'Attentive to details', 'Amazing skills', 'Professional', 'Great value', 'On time delivery'],
  },
  {
    name: 'Traid', avatar: null, date: 'Sep 2026',
    text: "One of the best Minecraft Renders I've seen! Definitely a go to if you need a thumbnail done.",
    tags: ['On time delivery', 'Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Above and beyond'],
  },
  {
    name: 'LookieMC', avatar: null, date: 'Sep 2026',
    text: 'this guy is the shit. SNOWLESS IS THE GOAT!!',
    tags: ['On time delivery', 'Professional', 'Great value', 'Clear communication', 'Very responsive', 'Proactive updates', 'Above and beyond', 'Attentive to details', 'Amazing skills'],
  },
  {
    name: 'quartzlegacy', avatar: null, date: 'Aug 2026',
    text: 'I love the results, very much worth the cost!',
    tags: ['Professional', 'Amazing skills', 'Clear communication', 'Very responsive'],
  },
  {
    name: 'Basic_Fortress', avatar: null, date: 'Jul 2026',
    text: 'Really chill guy, understanding and very very hard worker',
    tags: ['Professional', 'Great value', 'Proactive updates', 'Very responsive'],
  },
  {
    name: 'LuckyRNG', avatar: null, date: 'Jun 2026',
    text: 'Amazing work! Definitely recommend! Such a flexible and create artist!!!',
    tags: ['On time delivery', 'Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Receptive to feedback', 'Attentive to details', 'Above and beyond'],
  },
  {
    name: 'LowQKrylo', avatar: null, date: 'Jun 2026', text: '',
    tags: ['On time delivery', 'Professional', 'Amazing skills'],
  },
  {
    name: 'iiTzViridian', avatar: null, date: 'Nov 2025',
    text: 'Very underrated designer, they were able to replicate all my thoughts perfectly and encapsulate the feel I wanted for what I commissioned, expect me to commission more!',
    tags: ['Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Above and beyond', 'Attentive to details', 'Receptive to feedback'],
  },
]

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
  const name = review.name ?? 'Client'
  const extraTags = review.tags.length - MAX_TAGS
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

      {review.tags.length > 0 && (
        <ul className="rv-tags" aria-label="Highlights">
          {review.tags.slice(0, MAX_TAGS).map(t => <li key={t}>{t}</li>)}
          {extraTags > 0 && <li className="rv-tags-more">+{extraTags}</li>}
        </ul>
      )}
    </Reveal>
  )
}

export default function Reviews() {
  return (
    <section className="rv-section" aria-labelledby="rv-title">
      <div className="rv-inner">
        <div className="rv-head">
          <Reveal as="h2" variant="text" id="rv-title">Reviews</Reveal>
        </div>
        <ul className="rv-grid">
          {REVIEWS.map((r, i) => <ReviewCard key={`${r.date}-${i}`} review={r} index={i} />)}
        </ul>
      </div>
    </section>
  )
}

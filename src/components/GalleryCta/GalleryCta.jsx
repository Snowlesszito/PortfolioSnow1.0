import { Link } from 'react-router-dom'
import './GalleryCta.css'

// as quatro galerias públicas (rotas de src/seo/routes.js)
const GALLERIES = [
  { to: '/thumbnails', label: 'Thumbnails' },
  { to: '/keyarts', label: 'Key Art' },
  { to: '/promotional', label: 'Promotional' },
  { to: '/profiles', label: 'Profile pictures' },
]

/*
 * Chamada no fim das galerias: como encomendar (dados reais dos Termos)
 * e links para as outras galerias (`current` = rota da página atual).
 */
export default function GalleryCta({ what, current }) {
  const others = GALLERIES.filter(g => g.to !== current)
  return (
    <>
    <aside className="gcta" aria-labelledby="gcta-title">
      <div className="gcta-copy">
        <h2 id="gcta-title">Want {what}?</h2>
        <p>
          Send your idea and references on Discord (<strong>ssnowlesss</strong>). You get a draft
          for approval, up to 3 revisions, and delivery in 2 to 7 business days.
        </p>
      </div>
      <div className="gcta-actions">
        <Link to="/tos" className="cta">
          <span className="cta-label">Read the commission terms</span>
          <span className="cta-arrow" aria-hidden="true">{'\u2197\uFE0E'}</span>
        </Link>
        <Link to="/" className="cta-ghost cta-ghost--light">See all categories</Link>
      </div>
    </aside>

    <nav className="gnav" aria-labelledby="gnav-title">
      <h2 id="gnav-title" className="gnav-title">More Minecraft art</h2>
      <ul className="gnav-list">
        {others.map(g => (
          <li key={g.to}>
            <Link to={g.to} className="gnav-link">
              {g.label} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
    </>
  )
}

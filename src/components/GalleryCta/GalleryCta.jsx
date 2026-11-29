import { Link } from 'react-router-dom'
import './GalleryCta.css'

/* Chamada no fim das galerias: como encomendar (dados reais dos Termos). */
export default function GalleryCta({ what }) {
  return (
    <aside className="gcta" aria-labelledby="gcta-title">
      <div className="gcta-copy">
        <h2 id="gcta-title">Want {what}?</h2>
        <p>
          Send your idea and references on Discord (<strong>ssnowlesss</strong>). You get a draft
          for approval, up to 3 revisions, and delivery in 2 to 7 business days.
        </p>
      </div>
      <div className="gcta-actions">
        <Link to="/tos" className="gcta-btn gcta-btn--primary">Read the commission terms</Link>
        <Link to="/" className="gcta-btn">See all categories</Link>
      </div>
    </aside>
  )
}

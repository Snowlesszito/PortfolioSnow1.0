import { Link } from 'react-router-dom'
import Reveal from '../Reveal/Reveal'
import './PageHeader.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`

/*
 * Cabeçalho das páginas internas, no mesmo tema do hero da home:
 * faixa azul, logo, voltar, título branco gigante e a onda que leva ao branco.
 */
export default function PageHeader({ title, eyebrow, subtitle, children }) {
  return (
    <header className="ph">
      <nav className="ph-bar" aria-label="Site">
        <Link to="/" className="ph-logo" aria-label="Snowless, home">
          <img src={LOGO} alt="Snowless" width="678" height="160" />
        </Link>
        <Link to="/" className="ph-back">
          <span aria-hidden="true">←</span> Back to home
        </Link>
      </nav>

      <div className="ph-inner">
        <Reveal as="h1" variant="text" className="ph-title">
          {/* eyebrow: contexto do serviço dentro do H1 (ex.: "Minecraft YouTube Thumbnails") */}
          {eyebrow && <><span className="ph-eyebrow">{eyebrow}</span>{' '}</>}
          {title}
        </Reveal>
        {subtitle && <Reveal as="p" delay={120} className="ph-subtitle">{subtitle}</Reveal>}
        {children}
      </div>

      <svg className="ph-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120V70c90-10 150-48 250-44s140 44 240 40 150-50 260-52 150 46 250 48 140-38 230-44 110 18 210 22V120Z" />
      </svg>
    </header>
  )
}

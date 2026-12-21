import Reveal from '../Reveal/Reveal'
import SiteNav from '../SiteNav/SiteNav'
import './PageHeader.css'

/*
 * Cabeçalho das páginas internas, no mesmo tema do hero da home:
 * faixa azul, menu do topo, título branco gigante e a onda que leva ao branco.
 */
export default function PageHeader({ title, eyebrow, subtitle, children }) {
  return (
    <header className="ph">
      <SiteNav as="div" />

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

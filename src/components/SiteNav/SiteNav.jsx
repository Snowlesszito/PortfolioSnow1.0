import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { goToSection } from './sectionScroll'
import './SiteNav.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`

// seções da Home (id da âncora) na ordem do menu
const ITEMS = [
  { id: 'top', label: 'Home' },
  { id: 'categories', label: 'Work' },
  { id: 'commission-status', label: 'Commission Status' },
  { id: 'reviews', label: 'Reviews' },
]

// galerias contam como "Work" no estado ativo
const WORK_PATHS = ['/thumbnails', '/keyarts', '/promotional', '/profiles']

// estado ativo inicial só pela rota (igual no pré-render e no navegador)
const initialActive = pathname =>
  pathname === '/' ? 'top' : WORK_PATHS.includes(pathname) ? 'categories' : null

const hrefOf = id => (id === 'top' ? '/' : `/#${id}`)

/*
 * Menu do topo (Home e páginas internas): logo, links para as seções da Home
 * e "Work with me" (contato no rodapé da Home).
 * Na Home, rola até a seção sem pôr #hash no endereço; nas páginas internas,
 * leva para /#secao e a Home rola até lá ao abrir.
 */
export default function SiteNav({ as: Tag = 'header', className = '' }) {
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const [spy, setSpy] = useState(() => initialActive(pathname))
  const active = onHome ? spy : initialActive(pathname)

  // Home: o item ativo segue a seção que está na tela
  useEffect(() => {
    if (!onHome) return
    let raf = 0
    const update = () => {
      raf = 0
      const line = window.innerHeight * 0.35
      let current = window.scrollY < window.innerHeight * 0.5 ? 'top' : null
      for (const { id } of ITEMS.slice(1)) {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (r && r.top <= line && r.bottom > line) current = id
      }
      setSpy(current)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    raf = requestAnimationFrame(update)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [onHome])

  // na Home: rola direto (se a seção já existe); fora dela, segue o link
  const handleClick = id => e => {
    if (!onHome) return
    if (goToSection(id)) e.preventDefault()
  }

  return (
    <Tag className={`site-nav ${className}`.trim()}>
      <Link to="/" className="site-nav-brand" aria-label="Snowless, home" onClick={handleClick('top')}>
        <img src={LOGO} alt="Snowless" width="678" height="160" />
      </Link>
      <nav className="site-nav-links" aria-label="Main">
        <ul>
          {ITEMS.map(item => (
            <li key={item.id}>
              <Link
                to={hrefOf(item.id)}
                onClick={handleClick(item.id)}
                aria-current={active === item.id ? (onHome ? 'location' : 'true') : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Link to="/#contact" className="cta site-nav-cta" onClick={handleClick('contact')}>
        <span className="cta-label">Work with me</span>
        <span className="cta-arrow" aria-hidden="true">{'\u2197\uFE0E'}</span>
      </Link>
    </Tag>
  )
}

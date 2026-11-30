import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigationType } from 'react-router-dom'
import './Home.css'
import CategoryShowcase from '../../components/CategoryShowcase/CategoryShowcase'
import BeforeAfterSlider from '../../components/BeforeAfterSlider/BeforeAfterSlider'
import CommissionPanel from '../../components/CommissionPanel/CommissionPanel'
import Reveal from '../../components/Reveal/Reveal'
import WorkedWith from '../../components/WorkedWith/WorkedWith'
import Reviews from '../../components/Reviews/Reviews'
import HowToCommission from '../../components/HowToCommission/HowToCommission'

// avatar leve (o original tem 2,6 MB e 3840px; aqui ele aparece com 72px)
const AVATAR_DIR = `${import.meta.env.BASE_URL}site-assets/profile/`
const HERO_DIR = `${import.meta.env.BASE_URL}site-assets/hero/`

// partículas de tinta dourada subindo da ponta do pincel (valores fixos, sem
// aleatório, para o HTML pré-renderizado ser igual ao do navegador)
// x: deriva lateral · h: altura que sobe · s: tamanho · t: duração · d: atraso · o: deslocamento inicial
const PAINT = [
  { x: -18, h: 120, s: 13, t: 2.6, d: 0,    o: -8, c: 'gold' },
  { x: 14,  h: 150, s: 9,  t: 3.1, d: 0.4,  o: 6,  c: 'light' },
  { x: -6,  h: 100, s: 16, t: 2.2, d: 0.9,  o: 0,  c: 'gold' },
  { x: 26,  h: 135, s: 8,  t: 2.9, d: 1.3,  o: 10, c: 'white' },
  { x: -28, h: 160, s: 10,  t: 3.4, d: 1.7,  o: -12, c: 'light' },
  { x: 8,   h: 110, s: 12,  t: 2.4, d: 2.1,  o: 4,  c: 'gold' },
  { x: -12, h: 145, s: 8,  t: 3.0, d: 2.5,  o: -4, c: 'white' },
  { x: 20,  h: 125, s: 14, t: 2.7, d: 0.7,  o: 12, c: 'gold' },
  { x: -22, h: 95,  s: 9,  t: 2.0, d: 1.9,  o: -10, c: 'light' },
  { x: 4,   h: 170, s: 10,  t: 3.6, d: 1.1,  o: 2,  c: 'gold' },
]
const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`
const NAV = [
  { label: 'Thumbnails', to: '/thumbnails' },
  { label: 'Key Arts', to: '/keyarts' },
  { label: 'Promotional', to: '/promotional' },
  { label: 'Profiles', to: '/profiles' },
]

const DISCORD_USER = 'ssnowlesss'

const HERO_TITLE = 'Where good ideas get crafted into covers.'

// Copia texto para a área de transferência, com fallback para navegadores sem a API.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      ta.remove()
    }
  }
}

// Ícones dos contatos (24×24, preenchidos com a cor do texto do botão)
const ICONS = {
  x: <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />,
  // maleta com botão de play: ícone próprio para o YTJobs (não é o logo oficial)
  ytjobs: <path fillRule="evenodd" d="M9 2h6a1 1 0 0 1 1 1v3h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5V3a1 1 0 0 1 1-1Zm1 2v2h4V4h-4Zm0 7v7l6-3.5-6-3.5Z" />,
  // logo do VGen (símbolo de vgen.co/img/logo-icon-black-outline.svg, sem o contorno),
  // centralizado no quadro 24×24 e numa cor só, como os outros ícones
  vgen: (
    <g transform="translate(12 12) scale(1.15) translate(-15.85 -14.95)">
      <path fillRule="evenodd" d="M16.317 9.048a5.47 5.47 0 0 1 7.725.405l.26.287.002.004c1.175 1.268 1.897 2.791 1.863 3.913v.003c-.007.274-.084.55-.239.802l-.019.03-.044.071-.166.258c-.143.219-.35.528-.61.897a33 33 0 0 1-2.123 2.72c-.863.989-1.897 2.029-3.014 2.834-1.088.784-2.438 1.478-3.899 1.478-1.444 0-2.833-.681-3.975-1.448-1.179-.79-2.305-1.817-3.264-2.798a38 38 0 0 1-3.325-3.919l-.02-.028c-.143-.224-.234-.383-.283-.69A1.598 1.598 0 0 1 7.1 12.054c.48.106.76.353.967.632l.001.001.01.014.04.055.167.223a35 35 0 0 0 2.82 3.287c.88.9 1.833 1.757 2.757 2.377.962.645 1.7.905 2.191.905.363 0 .842-.145 1.424-.481l.406-.235-.355-.306a4 4 0 0 1-.322-.315l-1.294-1.438a5.47 5.47 0 0 1 .405-7.725m6.07 4.945a30 30 0 0 1-1.832 2.339l-.017.019-.233.266-2.006-1.98-.007-.006a2.268 2.268 0 1 1 3.37-3.035l.26.287c.25.279.465.588.572.933.11.355.099.732-.073 1.12l-.014.03z" />
    </g>
  ),
}

// reveal: só o ícone; no hover o texto aparece ao lado. Sem reveal: ícone + nome sempre.
const CONTACTS = [
  { id: 'x', label: 'X / Twitter', href: 'https://x.com/Snowlesszito', reveal: '@Snowlesszito' },
  { id: 'ytjobs', label: 'YTJobs', href: 'https://ytjobs.co/talent/profile/414383?r=152' },
  { id: 'vgen', label: 'VGen', href: 'https://vgen.co/Snowlesszito' },
]

function Home() {
  // Posição da Home: guardada ao sair (por qualquer link) e restaurada só no
  // voltar/avançar do navegador (POP). Entrando por link, abre no topo.
  const navType = useNavigationType()
  useLayoutEffect(() => {
    const saved = sessionStorage.getItem('homeScrollY')
    sessionStorage.removeItem('homeScrollY')
    const y = navType === 'POP' && saved !== null ? parseInt(saved, 10) || 0 : 0
    window.scrollTo({ top: y, left: 0, behavior: 'instant' })

    // se a altura mudar logo depois (imagens, dados do Firestore), confere de novo
    const raf = requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, left: 0, behavior: 'instant' })
    })

    return () => {
      cancelAnimationFrame(raf)
      // roda antes da página nova montar, com a rolagem da Home ainda intacta
      sessionStorage.setItem('homeScrollY', String(window.scrollY))
    }
    // só na montagem: o tipo de navegação que trouxe a Home
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const copyDiscord = async () => {
    const ok = await copyText(DISCORD_USER)
    setToast(ok ? 'Discord user copied!' : `Couldn't copy. My Discord is ${DISCORD_USER}`)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }

  // rola até a seção sem colocar #categories / #contact no endereço
  const scrollToSection = id => e => {
    e.preventDefault()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <div className="home">
      <main>
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="sunburst" aria-hidden="true" />

        <header className="home-nav">
          <Link to="/" className="home-brand" aria-label="Snowless, home">
            <img src={LOGO} alt="Snowless" width="678" height="160" />
          </Link>
          <nav aria-label="Main">
            <ul>
              {NAV.map(n => (
                <li key={n.to}><NavLink to={n.to}>{n.label}</NavLink></li>
              ))}
            </ul>
          </nav>
          <a href="#contact" className="home-nav-cta" onClick={scrollToSection('contact')}>Work with me</a>
        </header>

        <div className="hero-inner" id="content" tabIndex={-1}>
          <div className="hero-copy">
            {/* cada palavra sobe de trás de uma máscara, em sequência, na abertura */}
            <h1 id="hero-title" className="hero-title" aria-label={HERO_TITLE}>
              {HERO_TITLE.split(' ').map((word, i) => (
                <Fragment key={i}>
                  <span className="hero-word" aria-hidden="true">
                    <span style={{ '--i': i }}>{word}</span>
                  </span>{' '}
                </Fragment>
              ))}
            </h1>
            <div className="hero-intro">
              <img
                src={`${AVATAR_DIR}avatar-144.webp`}
                srcSet={`${AVATAR_DIR}avatar-72.webp 1x, ${AVATAR_DIR}avatar-144.webp 2x, ${AVATAR_DIR}avatar-216.webp 3x`}
                alt="" className="hero-avatar" width="72" height="72" fetchPriority="high"
              />
              <p>
                Hey! I&apos;m Snowless, a Minecraft thumbmaker (thumbnail artist) and 3D key artist with 3 years
                of experience, making Blender renders for YouTubers and Marketplace developers.
              </p>
            </div>
            <div className="hero-actions">
              <a href="#categories" className="btn btn-primary" onClick={scrollToSection('categories')}>See my work</a>
              <Link to="/tos" className="btn btn-on-blue">Commission terms</Link>
            </div>
          </div>

          <div className="hero-stage">
            {/* render em duas camadas: corpo atrás, braço na frente (animadas no CSS) */}
            <div className="hero-render" role="img" aria-label="Snowless's Minecraft character, a 3D render waving">
              {/* personagem + pincel juntos: a sombra dura segue o contorno do conjunto */}
              <div className="hero-render-figure">
                <img
                  className="hero-render-layer hero-render-body"
                  src={`${HERO_DIR}render-body.webp`} alt="" width="1100" height="835"
                  fetchPriority="high" decoding="async" draggable={false}
                />
                {/* braço + pincel se movem juntos */}
                <div className="hero-render-hand">
                  <img
                    className="hero-render-layer"
                    src={`${HERO_DIR}render-arm.webp`} alt="" width="1100" height="835"
                    fetchPriority="high" decoding="async" draggable={false}
                  />
                  <img
                    className="hero-render-layer"
                    src={`${HERO_DIR}render-brush.webp`} alt="" width="1100" height="835"
                    fetchPriority="high" decoding="async" draggable={false}
                  />
                </div>
              </div>
              {/* a tinta sai da ponta das cerdas: mesma animação do braço, fora da sombra */}
              <div className="hero-render-hand" aria-hidden="true">
                <span className="hero-paint">
                  {PAINT.map((p, i) => (
                    <span
                      key={i}
                      className={`hero-paint-dot hero-paint-dot--${p.c}`}
                      style={{ '--x': `${p.x}px`, '--h': `${p.h}px`, '--s': `${p.s}px`, '--t': `${p.t}s`, '--d': `${p.d}s`, '--o': `${p.o}px` }}
                    />
                  ))}
                </span>
              </div>
            </div>
          </div>
        </div>

        <a href="#categories" className="hero-scroll" aria-label="Scroll to categories" onClick={scrollToSection('categories')}>
          <span>Scroll</span>
        </a>

        <svg className="hero-wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 120V70c90-10 150-48 250-44s140 44 240 40 150-50 260-52 150 46 250 48 140-38 230-44 110 18 210 22V120Z" />
        </svg>
      </section>

      <CategoryShowcase />

      <BeforeAfterSlider />

      <CommissionPanel />

      <WorkedWith />

      <Reviews />

      <HowToCommission />
      </main>

      <footer id="contact" className="home-footer">
        <div className="footer-inner">
          <div className="footer-cta">
          <div className="footer-cta-copy">
          <Reveal as="h2" variant="text">Need art for your next Minecraft project?</Reveal>
          <Reveal as="p" delay={120}>Add me on Discord and send your idea and deadline, or reach out on any of these.</Reveal>
          <Reveal as="ul" delay={220} className="home-contacts">
            <li>
              <button
                type="button"
                className="btn btn-primary btn-reveal"
                onClick={copyDiscord}
                aria-label={`Copy Discord user ${DISCORD_USER}`}
              >
                <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
                <span className="btn-reveal-text" aria-hidden="true">{DISCORD_USER}</span>
              </button>
            </li>
            {CONTACTS.map(c => (
              <li key={c.id}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`btn btn-on-navy btn-with-icon${c.reveal ? ' btn-reveal' : ''}`}
                  aria-label={c.reveal ? `${c.label} ${c.reveal}` : undefined}
                >
                  <svg className="btn-icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[c.id]}</svg>
                  {c.reveal
                    ? <span className="btn-reveal-text" aria-hidden="true">{c.reveal}</span>
                    : <span>{c.label}</span>}
                </a>
              </li>
            ))}
          </Reveal>
          </div>
          {/* foto de perfil (a mesma do hero), ao lado do texto */}
          <Reveal className="footer-avatar" delay={300}>
            <img
              src={`${AVATAR_DIR}avatar-288.webp`}
              srcSet={`${AVATAR_DIR}avatar-144.webp 144w, ${AVATAR_DIR}avatar-216.webp 216w, ${AVATAR_DIR}avatar-288.webp 288w, ${AVATAR_DIR}avatar-432.webp 432w, ${AVATAR_DIR}avatar-576.webp 576w`}
              sizes="(max-width: 700px) 160px, (max-width: 1100px) 220px, 288px"
              alt="Snowless's profile picture: a Minecraft character with white hair, yellow glasses and a blue coat"
              width="288" height="288" loading="lazy" decoding="async"
            />
          </Reveal>
          </div>
          <small>© {new Date().getFullYear()} Snowless. <Link to="/tos">Terms of service</Link></small>
        </div>
      </footer>

      <div className="home-toast-region" role="status" aria-live="polite">
        {toast && <div className="home-toast">{toast}</div>}
      </div>
    </div>
  )
}

export default Home

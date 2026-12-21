import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './CategoryShowcase.css'
import { loadGalleryItems, getStaticGalleryItems } from '../../services/gallery'
import { artAlt } from '../../seo/artAlt'

/*
 * ── Artes de cada bloco ──
 * Cada bloco puxa as artes da galeria (`gallery`), na ordem do admin, e vai
 * alternando entre elas com um fade leve: a moldura 1 mostra as artes 1, 4, 7…,
 * a moldura 2 mostra 2, 5, 8… e a 3 mostra 3, 6, 9….
 * Para fixar uma arte numa moldura (sem alternar), troque `src: null` pela URL:
 *   { src: 'https://cdna.artstation.com/p/assets/images/images/.../large/snowless-t1.jpg', alt: 'Cobblemon thumbnail', fill: 'white' }
 * Se não houver imagem, aparece um bloco colorido (`fill`) no lugar.
 */
const CATEGORIES = [
  {
    id: 'thumbnail',
    gallery: 'thumbnails',
    theme: 'cyan',
    title: 'Thumbnail',
    subtitle: 'YouTube thumbnails with custom 3D renders, made to get clicks.',
    path: '/thumbnails',
    linkLabel: 'See all thumbnails',
    arts: [
      { src: null, alt: '', fill: 'white' },
      { src: null, alt: '', fill: 'navy' },
      { src: null, alt: '', fill: 'gold' },
    ],
  },
  {
    id: 'keyart',
    gallery: 'keyarts',
    theme: 'white',
    title: 'Key Art',
    subtitle: 'Key art for add-ons, skin packs and maps.',
    path: '/keyarts',
    linkLabel: 'See all key arts',
    arts: [
      { src: null, alt: '', fill: 'cyan' },
      { src: null, alt: '', fill: 'gold' },
      { src: null, alt: '', fill: 'navy' },
    ],
  },
  {
    id: 'promotional',
    gallery: 'promocional',
    theme: 'cyan',
    title: 'Promotional',
    subtitle: 'Banners and art for launches and special dates.',
    path: '/promotional',
    linkLabel: 'See all promotional art',
    arts: [
      { src: null, alt: '', fill: 'white' },
      { src: null, alt: '', fill: 'gold' },
      { src: null, alt: '', fill: 'navy' },
    ],
  },
  {
    id: 'profile',
    gallery: 'profiles',
    theme: 'navy',
    title: 'Profile',
    subtitle: 'Avatars with personality.',
    path: '/profiles',
    linkLabel: 'See all profile pictures',
    arts: [
      { src: null, alt: '', fill: 'cyan' },
      { src: null, alt: '', fill: 'gold' },
      { src: null, alt: '', fill: 'white' },
    ],
  },
]

const FRAMES = 3
const MAX_PER_FRAME = 4
const TICK_MS = 1600 // uma moldura troca a cada tick; cada uma troca a cada ~4,8s

// Dígitos 5×7 em pixels, no espírito da fonte do Minecraft.
const DIGITS = {
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  3: ['01110', '10001', '00001', '00110', '00001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
}

function PixelNumber({ value }) {
  const chars = String(value).padStart(2, '0').split('')
  const pixels = []
  chars.forEach((ch, ci) => {
    DIGITS[ch].forEach((row, y) => {
      ;[...row].forEach((bit, x) => {
        if (bit === '1') pixels.push([ci * 6 + x, y])
      })
    })
  })
  // sombra deslocada, como o texto do Minecraft: a cor de destaque fica só na sombra
  return (
    <svg className="cat-number" viewBox="0 0 11.5 7.5" shapeRendering="crispEdges" aria-hidden="true">
      <g className="cat-number-shadow" transform="translate(0.5 0.5)">
        {pixels.map(([x, y]) => <rect key={`s${x}-${y}`} x={x} y={y} width="1" height="1" />)}
      </g>
      <g className="cat-number-face">
        {pixels.map(([x, y]) => <rect key={`f${x}-${y}`} x={x} y={y} width="1" height="1" />)}
      </g>
    </svg>
  )
}

const pad = n => String(n).padStart(2, '0')

// guarda src + label: o label entra no alt de cada arte (inclusive as ocultas)
const toPreviews = items => items
  .filter(item => item?.src)
  .map(item => ({ src: item.src, label: item.label }))
  .slice(0, FRAMES * MAX_PER_FRAME)

const staticPreviews = Object.fromEntries(
  CATEGORIES.map(cat => [cat.id, toPreviews(getStaticGalleryItems(cat.gallery))]),
)

// quantas vezes a moldura `frame` já trocou até o tick atual (trocas escalonadas)
const stepsFor = (tick, frame) => Math.floor((tick + (FRAMES - frame) % FRAMES) / FRAMES)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function CategoryShowcase() {
  const [active, setActive] = useState(0)
  // cada bloco anima a entrada quando chega no meio da tela
  const [seen, setSeen] = useState(() => new Set())
  const [inView, setInView] = useState(false)
  const [previews, setPreviews] = useState(staticPreviews)
  const [tick, setTick] = useState(0)
  const [loaded, setLoaded] = useState(() => new Set())
  const markLoaded = src => setLoaded(prev => (prev.has(src) ? prev : new Set(prev).add(src)))
  // proporção real (largura / altura) de cada arte, lida quando ela carrega.
  // A moldura assume essa proporção, então a arte preenche tudo sem corte.
  const [ratios, setRatios] = useState(() => new Map())
  const handleLoad = (src, img) => {
    markLoaded(src)
    const ratio = img.naturalWidth / img.naturalHeight
    if (!Number.isFinite(ratio) || ratio <= 0) return
    setRatios(prev => (prev.get(src) === ratio ? prev : new Map(prev).set(src, ratio)))
  }
  const rootRef = useRef(null)
  const blockRefs = useRef([])

  useEffect(() => {
    let alive = true
    Promise.all(CATEGORIES.map(cat => loadGalleryItems(cat.gallery))).then(results => {
      if (!alive) return
      setPreviews(prev => {
        const next = { ...prev }
        CATEGORIES.forEach((cat, i) => {
          const items = toPreviews(results[i])
          if (items.length) next[cat.id] = items
        })
        return next
      })
    }).catch(() => {})
    return () => { alive = false }
  }, [])

  useEffect(() => {
    // bloco ativo = o que cruza a linha do meio da tela
    const blockObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const index = Number(entry.target.dataset.index)
        setActive(index)
        setSeen(prev => (prev.has(index) ? prev : new Set(prev).add(index)))
      })
    }, { rootMargin: '-50% 0px -50% 0px' })

    const sectionObserver = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '-35% 0px -35% 0px' },
    )

    blockRefs.current.forEach(el => el && blockObserver.observe(el))
    if (rootRef.current) sectionObserver.observe(rootRef.current)
    return () => {
      blockObserver.disconnect()
      sectionObserver.disconnect()
    }
  }, [])

  // as artes só alternam enquanto a seção está na tela
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return
    const id = setInterval(() => setTick(t => t + 1), TICK_MS)
    return () => clearInterval(id)
  }, [inView])

  const goTo = index => {
    blockRefs.current[index]?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section
      id="categories"
      ref={rootRef}
      className={`cat-showcase cat-theme-${CATEGORIES[active].theme}`}
      aria-label="Categories"
    >
      {CATEGORIES.map((cat, i) => (
        <article
          key={cat.id}
          ref={el => { blockRefs.current[i] = el }}
          data-index={i}
          className={`cat-block cat-block--${cat.id}${seen.has(i) ? ' is-seen' : ''}`}
          aria-labelledby={`cat-title-${cat.id}`}
        >
          <div className="cat-copy">
            <PixelNumber value={i + 1} />
            <p className="cat-counter">{pad(i + 1)} / {pad(CATEGORIES.length)}</p>
            <h2 id={`cat-title-${cat.id}`} className="cat-title">{cat.title}</h2>
            <p className="cat-subtitle">{cat.subtitle}</p>
            <Link to={cat.path} className="cta cat-btn" aria-label={cat.linkLabel}>
              <span className="cta-label">See all</span>
              <span className="cta-arrow" aria-hidden="true">{'\u2197\uFE0E'}</span>
            </Link>
          </div>

          <div className="cat-stage">
            {cat.arts.map((art, j) => {
              const pool = previews[cat.id] ?? []
              // a moldura j mostra as artes j, j+3, j+6… da galeria
              const items = art.src ? [{ src: art.src }] : pool.filter((_, k) => k % FRAMES === j)
              const srcs = items.map(item => item.src)
              const altOf = k => art.alt || artAlt(cat.gallery, items[k], art.src ? j : j + k * FRAMES)
              const current = srcs.length ? stepsFor(tick, j) % srcs.length : 0
              const waiting = srcs.length > 0 && !loaded.has(srcs[current])
              const ratio = ratios.get(srcs[current])
              return (
                <figure
                  key={j}
                  className={`cat-art cat-art--${j + 1} cat-fill-${art.fill}`}
                  style={ratio ? { '--art-ratio': ratio } : undefined}
                >
                  {/* skeleton enquanto a arte da vez ainda não carregou */}
                  {waiting && <span className="skeleton cat-skeleton" aria-hidden="true" />}
                  {srcs.length
                    ? srcs.map((src, k) => (
                        <img
                          key={src}
                          src={src}
                          alt={altOf(k)}
                          aria-hidden={k === current ? undefined : 'true'}
                          className={[
                            k === current ? 'is-current' : '',
                            loaded.has(src) ? 'is-loaded' : '',
                          ].filter(Boolean).join(' ')}
                          loading="lazy"
                          draggable={false}
                          onLoad={e => handleLoad(src, e.currentTarget)}
                          onError={() => markLoaded(src)}
                        />
                      ))
                    : <span className="cat-placeholder">{cat.title}</span>}
                </figure>
              )
            })}
          </div>
        </article>
      ))}

      <nav className={`cat-dots${inView ? ' is-visible' : ''}`} aria-label="Category navigation">
        {CATEGORIES.map((cat, i) => (
          <button
            key={cat.id}
            type="button"
            className={i === active ? 'is-active' : ''}
            aria-label={`Go to ${cat.title}`}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </nav>
    </section>
  )
}

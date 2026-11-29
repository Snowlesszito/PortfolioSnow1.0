import { useEffect, useRef, useState } from 'react'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const REVEAL_OPTIONS = { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
const COUNT_OPTIONS = { threshold: 0.4 }

/* Dispara uma vez quando o elemento entra na tela. */
function useInView(options = REVEAL_OPTIONS) {
  const ref = useRef(null)
  const [inView, setInView] = useState(reducedMotion)

  useEffect(() => {
    if (inView || !ref.current) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        io.disconnect()
      }
    }, options)
    io.observe(ref.current)
    return () => io.disconnect()
  }, [inView, options])

  return [ref, inView]
}

/*
 * <Reveal> entra na tela com animação quando aparece no scroll.
 *   variant="up"   sobe e aparece (padrão; cards, parágrafos)
 *   variant="text" sai de trás de uma máscara (títulos)
 *   delay          atraso em ms, para entrar em sequência
 * Estilos em App.css (.reveal). Com "reduzir movimento", aparece direto.
 */
export default function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) {
  const [ref, inView] = useInView()
  return (
    <Tag
      ref={ref}
      className={`reveal reveal--${variant}${inView ? ' is-in' : ''} ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {/* no "text", a máscara fica num span interno: o observer não enxerga
          elementos totalmente recortados por clip-path */}
      {variant === 'text' ? <span className="reveal-inner">{children}</span> : children}
    </Tag>
  )
}

/* Número que conta de 0 até `value` quando entra na tela. */
export function CountUp({ value, prefix = '', duration = 1200 }) {
  const [ref, inView] = useInView(COUNT_OPTIONS)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView || reducedMotion()) return
    let raf
    const start = performance.now()
    const tick = now => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(value * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])

  return (
    <span ref={ref} aria-label={`${prefix}${value}`}>
      <span aria-hidden="true">{prefix}{reducedMotion() ? value : shown}</span>
    </span>
  )
}

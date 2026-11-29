import { useState } from 'react'
import Reveal from '../Reveal/Reveal'
import './BeforeAfterSlider.css'

/*
 * Antes/depois com slider.
 * As duas imagens precisam ter o mesmo tamanho. Para trocar a arte, troque os
 * caminhos abaixo e ajuste ASPECT se a proporção mudar (ex.: '16 / 9').
 * Com null, aparece um placeholder.
 */
const BASE = `${import.meta.env.BASE_URL}site-assets/before-after/`
const BEFORE_SRC = `${BASE}crow-before.webp`
const AFTER_SRC = `${BASE}crow-after.webp`
const ASPECT = '4 / 5'

function Panel({ src, label, tone }) {
  if (src) return <img src={src} alt={label} draggable={false} width="1200" height="1500" loading="lazy" decoding="async" />
  return (
    <div className={`bas-placeholder bas-placeholder--${tone}`} aria-hidden="true">
      <span>{tone === 'before' ? 'Before' : 'After'} image</span>
    </div>
  )
}

export default function BeforeAfterSlider() {
  const [pos, setPos] = useState(50)

  return (
    <section className="bas-section" aria-labelledby="bas-title">
      <div className="bas-inner">
        <div className="bas-head">
          <Reveal as="h2" variant="text" id="bas-title">Before &amp; after</Reveal>
          <Reveal as="p" delay={120}>Drag the handle to see the raw scene turn into the final piece.</Reveal>
        </div>

        <Reveal className="bas-frame" delay={180} style={{ '--pos': `${pos}%`, aspectRatio: ASPECT }}>
          {/* skeleton por baixo: aparece enquanto as imagens carregam */}
          <span className="skeleton bas-skeleton" aria-hidden="true" />
          {/* depois (embaixo, inteiro) */}
          <div className="bas-layer">
            <Panel src={AFTER_SRC} label="After: final render with lighting and atmosphere" tone="after" />
          </div>
          {/* antes (em cima, recortado até o puxador) */}
          <div className="bas-layer bas-layer--before">
            <Panel src={BEFORE_SRC} label="Before: raw Minecraft scene" tone="before" />
          </div>

          <span className="bas-tag bas-tag--before" aria-hidden="true">Before</span>
          <span className="bas-tag bas-tag--after" aria-hidden="true">After</span>

          <span className="bas-handle" aria-hidden="true">
            <span className="bas-knob">
              <svg viewBox="0 0 16 10" shapeRendering="crispEdges">
                <path d="M0 5h1V4h1V3h1V2h1v6H3V7H2V6H1V5zM16 5h-1V4h-1V3h-1V2h-1v6h1V7h1V6h1V5z" />
              </svg>
            </span>
          </span>

          {/* range invisível por cima de tudo: arrastar, tocar e teclado (setas) */}
          <input
            className="bas-range"
            type="range"
            min="0"
            max="100"
            step="0.5"
            value={pos}
            onChange={e => setPos(Number(e.target.value))}
            aria-label="Before and after comparison: move to reveal more of the before or after image"
          />
        </Reveal>
      </div>
    </section>
  )
}

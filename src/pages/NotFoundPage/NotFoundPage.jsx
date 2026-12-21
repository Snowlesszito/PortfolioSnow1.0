import { Link } from 'react-router-dom'
import './NotFoundPage.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`

// "404" em pixels 5×7, igual aos números das categorias
const DIGITS = {
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
}

function Pixel404() {
  const pixels = []
  ;['4', '0', '4'].forEach((ch, ci) => {
    DIGITS[ch].forEach((row, y) => {
      ;[...row].forEach((bit, x) => { if (bit === '1') pixels.push([ci * 6 + x, y]) })
    })
  })
  return (
    <svg className="nf-code" viewBox="0 0 17.5 7.5" shapeRendering="crispEdges" aria-hidden="true">
      <g className="nf-code-shadow" transform="translate(0.5 0.5)">
        {pixels.map(([x, y]) => <rect key={`s${x}-${y}`} x={x} y={y} width="1" height="1" />)}
      </g>
      <g className="nf-code-face">
        {pixels.map(([x, y]) => <rect key={`f${x}-${y}`} x={x} y={y} width="1" height="1" />)}
      </g>
    </svg>
  )
}

export default function NotFoundPage() {
  return (
    <main className="nf-page">
      <Link to="/" className="nf-logo" aria-label="Snowless, home">
        <img src={LOGO} alt="Snowless" width="678" height="160" />
      </Link>

      <div className="nf-content">
        <Pixel404 />
        <h1 className="nf-title">Page not found</h1>
        <p className="nf-subtitle">This block doesn&apos;t exist. The address may be wrong or the page was moved.</p>
        <Link to="/" className="cta nf-btn">
          <span className="cta-label">Back to home</span>
          <span className="cta-arrow" aria-hidden="true">{'\u2197\uFE0E'}</span>
        </Link>
      </div>
    </main>
  )
}

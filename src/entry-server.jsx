// Entrada usada só no build (scripts/prerender.mjs): renderiza o app para uma
// URL e devolve o HTML. No navegador, src/main.jsx monta o app normalmente.
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  )
}

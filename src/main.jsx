import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// /thumbnails.html → /thumbnails (o build gera páginas .html; a URL canônica é sem extensão)
const { pathname, search, hash } = window.location
if (pathname.endsWith('.html')) {
  const clean = pathname === '/index.html' ? '/' : pathname.slice(0, -'.html'.length)
  window.history.replaceState(null, '', clean + search + hash)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
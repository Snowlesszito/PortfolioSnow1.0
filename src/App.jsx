import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Home from './pages/Home/Home'
import ThumbnailsPage from './pages/ThumbnailsPage/ThumbnailsPage.jsx'
import KeyArtsPage from './pages/KeyArtsPage/KeyArtsPage'
import PromotionalPage from './pages/PromotionalPage/PromotionalPage'
import ProfilePage from './pages/ProfilePage/Profile'
import TosPage from './pages/TosPage/TosPage'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage'
import './App.css'
import useRouteSeo from './seo/useRouteSeo'

// Admin e login só são baixados quando alguém acessa essas rotas
// (tira o painel, as finanças e o login do Firebase do pacote dos visitantes).
const AdminPage = lazy(() => import('./pages/AdminPage/AdminPage'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage/AdminLoginPage'))
const RequireAuth = lazy(() => import('./components/RequireAuth/RequireAuth'))

function AdminFallback() {
  return (
    <div className="auth-skeleton" aria-busy="true" aria-label="Loading">
      <div className="skeleton auth-skeleton-bar" />
      <div className="auth-skeleton-grid">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton auth-skeleton-card" />)}
      </div>
    </div>
  )
}

function ScrollToTop() {
  const location = useLocation()

  // páginas internas abrem no topo (antes de pintar, sem herdar a rolagem da Home);
  // a Home cuida da própria posição (ver Home.jsx)
  useLayoutEffect(() => {
    if (location.pathname === '/') return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname])

  return null
}

function App() {
  // título, descrição e canonical certos ao navegar sem recarregar
  useRouteSeo()

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    const params = new URLSearchParams(window.location.search)
    const redirectPath = params.get('p')
    if (redirectPath) {
      window.history.replaceState(null, '', redirectPath)
    }

    const el = document.getElementById('loading-screen')
    if (!el) return

    const dismiss = () => {
      el.classList.add('done')
      setTimeout(() => el.remove(), 500)
    }

    // The app is mounted at this point; third-party images should not block the UI.
    const timer = setTimeout(dismiss, 300)
    return () => clearTimeout(timer)
  }, [])

  // "Pular para o conteúdo": foca o início do conteúdo sem pôr #hash no endereço
  const skipToContent = e => {
    // #content quando a página marca o início do conteúdo; senão, o <main>
    const target = document.getElementById('content') || document.querySelector('main')
    if (!target) return
    e.preventDefault()
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <a href="#content" className="skip-link" onClick={skipToContent}>Skip to content</a>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/thumbnails" element={<ThumbnailsPage />} />
        <Route path="/keyarts" element={<KeyArtsPage />} />
        <Route path="/promotional" element={<PromotionalPage />} />
        <Route path="/promocional" element={<Navigate to="/promotional" replace />} />
        <Route path="/tos" element={<TosPage />} />
        <Route path="/profiles" element={<ProfilePage />} />
        <Route path="/bagunça-a7k9x/login" element={<Suspense fallback={<AdminFallback />}><AdminLoginPage /></Suspense>} />
        <Route path="/bagunça-a7k9x" element={<Suspense fallback={<AdminFallback />}><RequireAuth><AdminPage /></RequireAuth></Suspense>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App

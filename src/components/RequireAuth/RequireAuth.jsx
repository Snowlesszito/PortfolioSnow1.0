import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { auth, checkAdminAccess } from '../../firebase-private'
import { onAuthStateChanged, signOut } from 'firebase/auth'
// visual do card de login, usado na mensagem de erro
import '../../pages/AdminPage/AdminPage.css'

export default function RequireAuth({ children }) {
  const [status, setStatus] = useState('pending') // pending | authenticated | unauthenticated | denied | error
  const [retry, setRetry] = useState(0)
  const location = useLocation()

  useEffect(() => {
    let alive = true
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!user) {
        if (alive) setStatus('unauthenticated')
        return
      }
      // o acesso é decidido pelas regras do Firebase, no servidor
      const access = await checkAdminAccess()
      if (!alive) return
      if (access === 'denied') {
        await signOut(auth)
        setStatus('denied')
      } else {
        setStatus(access === 'ok' ? 'authenticated' : 'error')
      }
    })
    return () => {
      alive = false
      unsubscribe()
    }
  }, [retry])

  // enquanto confere o login: skeleton da página (barra do topo + grade)
  if (status === 'pending') {
    return (
      <div className="auth-skeleton" aria-busy="true" aria-label="Loading">
        <div className="skeleton auth-skeleton-bar" />
        <div className="auth-skeleton-grid">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton auth-skeleton-card" />)}
        </div>
      </div>
    )
  }
  if (status === 'unauthenticated' || status === 'denied') {
    return <Navigate to="/bagunça-a7k9x/login" state={{ from: location, denied: status === 'denied' }} replace />
  }
  if (status === 'error') {
    return (
      <main className="admin-login-page">
        <div className="admin-login">
          <h1>Painel</h1>
          <p className="admin-error" role="alert">Não foi possível conferir o acesso. Confira a internet e tente de novo.</p>
          <button type="button" onClick={() => { setStatus('pending'); setRetry(r => r + 1) }}>Tentar de novo</button>
        </div>
      </main>
    )
  }

  return children
}

import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { auth } from '../../firebase-private'
import { onAuthStateChanged } from 'firebase/auth'

export default function RequireAuth({ children }) {
  const [status, setStatus] = useState('pending')
  const location = useLocation()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      setStatus(user ? 'authenticated' : 'unauthenticated')
    })
    return () => unsubscribe()
  }, [])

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
  if (status === 'unauthenticated') {
    return <Navigate to="/bagunça-a7k9x/login" state={{ from: location }} replace />
  }

  return children
}

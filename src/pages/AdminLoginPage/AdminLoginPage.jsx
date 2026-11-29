import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { auth } from '../../firebase-private'
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth'
import '../AdminPage/AdminPage.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/bagunça-a7k9x'

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      if (user) navigate(from, { replace: true })
    })
    return () => unsubscribe()
  }, [from, navigate])

  async function login(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate(from, { replace: true })
    } catch {
      setError('Email ou senha incorretos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login" onSubmit={login}>
        <img src={LOGO} alt="Snowless" width="678" height="160" />
        <h1>Painel</h1>
        <label>
          Email
          <input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label>
          Senha
          <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/" className="admin-login-back">← Voltar ao site</Link>
      </form>
    </main>
  )
}

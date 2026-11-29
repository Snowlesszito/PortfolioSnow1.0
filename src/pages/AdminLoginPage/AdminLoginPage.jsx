import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { auth, isAdminUser, isAdminConfigured } from '../../firebase-private'
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth'
import '../AdminPage/AdminPage.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`
const DENIED = 'Esta conta Google não tem acesso ao painel.'

/*
 * Login do painel com Google. Só a conta do dono (VITE_ADMIN_EMAIL, email
 * confirmado) entra; qualquer outra é deslogada na hora.
 */
export default function AdminLoginPage() {
  const [error, setError] = useState(isAdminConfigured ? '' : 'Login indisponível: VITE_ADMIN_EMAIL não está configurado.')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/bagunça-a7k9x'

  // sessão que já existe: dono vai ao painel, outra conta sai
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      if (!user) return
      if (isAdminUser(user)) {
        navigate(from, { replace: true })
      } else {
        signOut(auth)
        setError(DENIED)
      }
    })
    return () => unsubscribe()
  }, [from, navigate])

  async function loginWithGoogle() {
    setError('')
    setLoading(true)
    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const { user } = await signInWithPopup(auth, provider)
      if (!isAdminUser(user)) {
        await signOut(auth)
        setError(DENIED)
        return
      }
      navigate(from, { replace: true })
    } catch (err) {
      switch (err?.code) {
        case 'auth/popup-closed-by-user':
        case 'auth/cancelled-popup-request':
          break
        case 'auth/popup-blocked':
          setError('O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente de novo.')
          break
        case 'auth/unauthorized-domain':
          setError('Este domínio não está autorizado no Firebase (Authentication > Settings > Authorized domains).')
          break
        case 'auth/operation-not-allowed':
          setError('O login com Google não está ativado no Firebase.')
          break
        default:
          setError('Não foi possível entrar. Tente de novo.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login">
        <img src={LOGO} alt="Snowless" width="678" height="160" />
        <h1>Painel</h1>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="button" onClick={loginWithGoogle} disabled={loading || !isAdminConfigured}>
          {loading ? 'Entrando…' : 'Entrar com Google'}
        </button>
        <Link to="/" className="admin-login-back">← Voltar ao site</Link>
      </div>
    </main>
  )
}

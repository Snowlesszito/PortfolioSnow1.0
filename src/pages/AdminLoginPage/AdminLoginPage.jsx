import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { auth, checkAdminAccess } from '../../firebase-private'
import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth'
import '../AdminPage/AdminPage.css'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`
const DENIED = 'Esta conta não tem permissão para acessar o painel.'

/*
 * Login do painel com Google. O site não compara email: quem decide o acesso
 * são as regras do Firebase. Depois do login, confere se a conta consegue ler
 * os dados privados; se não consegue, sai na hora com "sem permissão".
 */
export default function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/bagunça-a7k9x'
  const [error, setError] = useState(location.state?.denied ? DENIED : '')
  const [loading, setLoading] = useState(false)

  // qualquer sessão (já existente ou recém-criada pelo popup): confere o acesso
  useEffect(() => {
    let alive = true
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!user) return
      setLoading(true)
      const access = await checkAdminAccess()
      if (!alive) return
      if (access === 'ok') {
        navigate(from, { replace: true })
        return
      }
      if (access === 'denied') {
        await signOut(auth)
        setError(DENIED)
      } else {
        setError('Não foi possível conferir o acesso. Confira a internet e tente de novo.')
      }
      setLoading(false)
    })
    return () => {
      alive = false
      unsubscribe()
    }
  }, [from, navigate])

  async function loginWithGoogle() {
    setError('')
    setLoading(true)
    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      // a conferência do acesso acontece no onAuthStateChanged acima
      await signInWithPopup(auth, provider)
    } catch (err) {
      setLoading(false)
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
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login">
        <img src={LOGO} alt="Snowless" width="678" height="160" />
        <h1>Painel</h1>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button type="button" onClick={loginWithGoogle} disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar com Google'}
        </button>
        <Link to="/" className="admin-login-back">← Voltar ao site</Link>
      </div>
    </main>
  )
}

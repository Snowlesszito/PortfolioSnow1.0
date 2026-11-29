import { useState, useEffect } from 'react'
import { db } from '../../firebase'
import { auth } from '../../firebase-private'
import { doc, getDoc } from 'firebase/firestore'
import { signOut } from 'firebase/auth'
import { Link } from 'react-router-dom'
import './AdminPage.css'
// depois do AdminPage.css, para as cores do painel de finanças prevalecerem
import FinancePanel from './FinancePanel'
import CommissionsSection from './CommissionsSection'
import ArtsSection from './ArtsSection'
import ChannelsSection from './ChannelsSection'
import { INITIAL_COMMISSIONS } from './adminShared'

const LOGO = `${import.meta.env.BASE_URL}site-assets/banner/logo-nav.png`

// ícones pixelados (16×16) da barra lateral
const ICONS = {
  commissions: 'M2 2h12v12H2zM4 4v2h8V4zm0 3v2h8V7zm0 3v2h5v-2z',
  finance: 'M1 3h14v10H1zm2 2v6h10V5zm4 1h2v1h1v1H8v1h2v3H9v1H7v-1H6v-1h2V9H6V6h1z',
  arts: 'M1 2h14v12H1zm2 2v6l3-3 2 2 2-3 3 4V4zm8 1h2v2h-2z',
  channels: 'M1 3h14v10H1zm5 3v4l4-2z',
}

const SECTIONS = [
  { id: 'commissions', label: 'Comissões' },
  { id: 'finance', label: 'Finanças' },
  { id: 'arts', label: 'Artes' },
  { id: 'channels', label: 'Canais' },
]

// ─── componente principal ─────────────────────────────────────────────────────
// Cada aba tem seu componente. Comissões, Artes e Canais ficam montadas o tempo
// todo (a inativa só fica escondida), para carregar tudo ao abrir o painel e não
// perder o que está sendo editado ao trocar de aba.

export default function AdminPage() {
  const [section, setSection] = useState('commissions')

  // comissões ficam aqui porque Finanças usa a lista de clientes
  const [commissions, setCommissions] = useState(INITIAL_COMMISSIONS)
  const [financeRefresh, setFinanceRefresh] = useState(0)

  // ── load commissions ──
  useEffect(() => {
    getDoc(doc(db, 'commissions', 'status')).then(snap => {
      if (snap.exists()) setCommissions({ ...INITIAL_COMMISSIONS, ...snap.data() })
    })
  }, [])

  // ─── render ───────────────────────────────────────────────────────────────

  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <Link to="/" className="admin-sidebar-logo" aria-label="Ver o site">
          <img src={LOGO} alt="Snowless" width="678" height="160" />
        </Link>
        <p className="admin-sidebar-tag">Painel</p>
        <nav className="admin-sidebar-nav" aria-label="Seções do painel">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              type="button"
              className={`admin-sidebar-item ${section === s.id ? 'active' : ''}`}
              aria-current={section === s.id ? 'page' : undefined}
              onClick={() => setSection(s.id)}
            >
              <svg className="admin-sidebar-icon" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
                <path fillRule="evenodd" d={ICONS[s.id]} />
              </svg>
              {s.label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-sidebar-back">← Ver o site</Link>
          <button type="button" className="admin-sidebar-logout" onClick={() => signOut(auth)}>Sair</button>
        </div>
      </aside>

      <main className="admin-main">

        {/* ─── FINANCE ─────────────────────────────────────────────────────── */}
        {section === 'finance' && (
          <FinancePanel clients={commissions.clients ?? []} refreshKey={financeRefresh} />
        )}

        <CommissionsSection
          hidden={section !== 'commissions'}
          commissions={commissions}
          setCommissions={setCommissions}
          onPaymentRecorded={() => setFinanceRefresh(n => n + 1)}
        />

        <ArtsSection hidden={section !== 'arts'} />

        <ChannelsSection hidden={section !== 'channels'} />

      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase'
import './CommissionPanel.css'
import Reveal, { CountUp } from '../Reveal/Reveal'

// Anos de experiência: atualize aqui quando fizer aniversário de carreira.
const YEARS_OF_EXPERIENCE = 3

// Status vindo do admin (campo `status` em commissions/status)
const STATUS = {
  Open:    { label: 'Open for commissions', tone: 'open' },
  Limited: { label: 'Limited slots', tone: 'limited' },
  Closed:  { label: 'Commissions closed', tone: 'closed' },
}

const count = list => (Array.isArray(list) ? list.length : 0)

export default function CommissionPanel() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'commissions', 'status'),
      snap => setData(snap.exists() ? snap.data() : {}),
      () => setFailed(true),
    )
    return () => unsub()
  }, [])

  // sem acesso aos dados: não mostra números inventados
  if (failed) return null

  const loading = data === null
  const status = STATUS[data?.status] ?? STATUS.Open
  const inQueue = count(data?.fila) + count(data?.wip) + count(data?.prontos)

  const stats = [
    { value: inQueue, label: 'In the queue now' },
    { value: count(data?.concluidos), label: 'Commissions completed', plus: true },
    { value: count(data?.clients), label: 'Clients served', plus: true },
    { value: YEARS_OF_EXPERIENCE, label: 'Years of experience', fixed: true },
  ]

  return (
    <section id="commission-status" className="cp-section" aria-labelledby="cp-title" aria-busy={loading}>
      <div className="cp-inner">
        <div className="cp-head">
          <Reveal as="h2" variant="text" id="cp-title">Commission status</Reveal>
          {loading
            ? <span className="skeleton cp-badge-skel" aria-hidden="true" />
            : (
              <Reveal as="p" delay={150} className={`cp-badge cp-badge--${status.tone}`}>
                <span className="cp-badge-dot" aria-hidden="true" />
                {status.label}
              </Reveal>
            )}
        </div>

        <ul className="cp-grid">
          {stats.map((s, i) => (
            <Reveal as="li" key={s.label} className="cp-card" delay={i * 90}>
              {/* valor fixo (anos) sai direto no HTML pré-renderizado, sem esperar o Firestore */}
              {s.fixed
                ? <span className="cp-number">{s.value}</span>
                : loading
                ? <span className="skeleton cp-number-skel" aria-hidden="true" />
                : (
                  <span className="cp-number">
                    {/* os números contam de 0 até o valor quando aparecem */}
                    <CountUp value={s.value} prefix={s.plus && s.value > 0 ? '+' : ''} />
                  </span>
                )}
              <span className="cp-label">{s.label}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

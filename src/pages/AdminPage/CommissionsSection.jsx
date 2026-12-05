import { useState } from 'react'
import { db } from '../../firebase'
import { doc, setDoc } from 'firebase/firestore'
import { addEntry, fmtBRL, todayISO } from '../../services/finance'
import { GALLERY_CATEGORY_LABELS } from './adminShared'

const STATUS_OPTIONS = ['Open', 'Closed', 'Limited']
const COLUMNS        = ['fila', 'wip', 'prontos', 'concluidos']
const COLUMN_LABELS  = {
  fila:       'Queue',
  wip:        'In Progress (WIP)',
  prontos:    'Ready for Delivery',
  concluidos: 'Completed',
}

// ─── aba Comissões: status, clientes e kanban ─────────────────────────────────
// O estado das comissões fica no AdminPage, porque a aba Finanças usa a lista
// de clientes. Ao registrar um recebimento, avisa o AdminPage (onPaymentRecorded)
// para a aba Finanças recarregar.

export default function CommissionsSection({ hidden, commissions, setCommissions, onPaymentRecorded }) {
  // ── pagamento opcional ao adicionar comissão (vai para Finanças) ──
  const [payment, setPayment] = useState({ amount: '', currency: 'USD', date: todayISO() })
  const [paymentMsg, setPaymentMsg] = useState({ type: '', text: '' })

  const [saved,        setSaved]       = useState(false)
  const [input,        setInput]       = useState(
    Object.fromEntries(COLUMNS.map(f => [f, { name: '', qty: '1' }]))
  )
  const [clientInput,  setClientInput] = useState({ name: '' })
  const [clientError,  setClientError] = useState('')
  const [dragging,     setDragging]    = useState(null)

  const [selectedClient, setSelectedClient] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [selectedStage, setSelectedStage] = useState(COLUMNS[0])
  const [expandedCompleted, setExpandedCompleted] = useState(false)
  const [expandedClients, setExpandedClients] = useState(false)

  // ─── commissions helpers ───────────────────────────────────────────────────

  async function saveCommissions(data) {
    await setDoc(doc(db, 'commissions', 'status'), data)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function exportSnapshot() {
    try {
      const blob = new Blob([JSON.stringify(commissions, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'commissions-snapshot.json'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.warn('Export snapshot failed', err)
    }
  }

  async function addItem(field) {
    const typedName = (input[field]?.name ?? '').trim()
    const qty  = parseInt(input[field]?.qty) || 1
    const clientName = typedName || selectedClient
    if (!clientName) return

    const prefixMap = { thumbnails: 'TN_', keyarts: 'KY_', profiles: 'PP_', promocional: 'WPP_' }
    const serviceKey = selectedService || ''
    const prefix = prefixMap[serviceKey] ?? ''

    const itemName = prefix ? `${prefix}${clientName}` : (
      serviceKey ? `${clientName} — ${(GALLERY_CATEGORY_LABELS[serviceKey] ?? serviceKey)}` : clientName
    )

    const updated = { ...commissions, [field]: [...commissions[field], ...Array(qty).fill(itemName)] }
    setCommissions(updated)
    setInput(prev => ({ ...prev, [field]: { name: '', qty: '1' } }))
    await saveCommissions(updated)

    // se informou valor, registra o recebimento nas Finanças (coleção privada)
    if (Number(payment.amount) > 0) {
      try {
        const entry = await addEntry({
          date: payment.date, client: clientName, service: serviceKey,
          description: qty > 1 ? `${qty}x ${itemName}` : itemName,
          currency: payment.currency, amount: payment.amount,
        })
        setPayment(p => ({ ...p, amount: '' }))
        onPaymentRecorded()
        setPaymentMsg({ type: 'ok', text: `Recebimento de ${fmtBRL(entry.amountBRL)} registrado em Finanças.` })
      } catch (err) {
        setPaymentMsg({ type: 'error', text: `A comissão foi adicionada, mas o recebimento não foi salvo: ${err.message}. Registre em Finanças.` })
      }
    }
  }

  function removeItem(field, index) {
    setCommissions(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }))
  }

  function generateCode(name) {
    return (name.match(/\b\w/g) ?? []).join('').slice(0, 3).toUpperCase()
  }

  async function addClient() {
    const name = clientInput.name.trim()
    if (!name) return
    if (commissions.clients.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      setClientError('Cliente já cadastrado.'); return
    }
    const updated = { ...commissions, clients: [...commissions.clients, { name, code: generateCode(name) }] }
    setCommissions(updated)
    setClientInput({ name: '' }); setClientError('')
    const ok = await saveCommissions(updated)
    if (ok) setSelectedClient(name)
  }

  function removeClient(index) {
    setCommissions(prev => {
      const newClients = prev.clients.filter((_, i) => i !== index)
      // if removed client was selected, clear selection
      const removed = prev.clients[index]
      if (removed && removed.name === selectedClient) setSelectedClient('')
      return { ...prev, clients: newClients }
    })
  }

  function onKanbanDragStart(field, index) { setDragging({ field, index }) }

  async function onDropColumn(targetField) {
    if (!dragging) return
    const { field, index } = dragging
    if (field === targetField) return
    const item = commissions[field][index]
    const updated = {
      ...commissions,
      [field]:       commissions[field].filter((_, i) => i !== index),
      [targetField]: [...commissions[targetField], item],
    }
    setCommissions(updated)
    setDragging(null)
    await saveCommissions(updated)
  }

  return (
    <div className="admin-page" hidden={hidden}>
      <div className="admin-header">
        <h1>Commissions</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="admin-save" onClick={() => saveCommissions(commissions)}>
            {saved ? '✓ Saved!' : 'Save'}
          </button>
          <button className="admin-save" onClick={() => exportSnapshot()} title="Download commissions snapshot as JSON">Export snapshot</button>
        </div>
      </div>

      <div className="admin-section">
        <h2>Commission Status</h2>
        <div className="admin-status-btns">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              className={`admin-status-btn ${commissions.status === s ? 'active' : ''}`}
              onClick={() => setCommissions(prev => ({ ...prev, status: s }))}
            >{s}</button>
          ))}
        </div>
      </div>

      <div className="admin-summary-grid">
        <div className="admin-summary-card">
          <span>Clientes cadastrados</span>
          <strong>{commissions.clients?.length ?? 0}</strong>
        </div>
        <div className="admin-summary-card">
          <span>Completed commissions</span>
          <strong>{commissions.concluidos?.length ?? 0}</strong>
        </div>
      </div>

      <div className="admin-section">
        <h2>Clientes</h2>
        <div className="admin-client-row">
          <input
            placeholder="Nome do cliente"
            value={clientInput.name}
            onChange={e => { setClientInput({ name: e.target.value }); setClientError('') }}
            onKeyDown={e => e.key === 'Enter' && addClient()}
          />
          <button onClick={addClient}>Add client</button>
        </div>
        {clientError && <p className="admin-error">{clientError}</p>}
        <p className="admin-info-text">Código gerado automaticamente a partir do nome.</p>
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead><tr><th>#</th><th>Name</th><th>Ações</th></tr></thead>
            <tbody>
              {(() => {
                const all = commissions.clients ?? []
                if (!all.length) return <tr><td colSpan="3">Nenhum cliente ainda.</td></tr>
                const showAll = expandedClients
                const list = showAll ? all : all.slice(0, 10)
                return list.map((c, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{c.name}</td>
                    <td><button className="admin-remove" onClick={() => removeClient(i)}>Remover</button></td>
                  </tr>
                ))
              })()}
            </tbody>
          </table>
          {(commissions.clients?.length ?? 0) > 10 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
              <button className="admin-more-btn" onClick={() => setExpandedClients(prev => !prev)}>
                {expandedClients ? 'Ver menos' : `Ver mais (${(commissions.clients?.length ?? 0) - 10})`}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="admin-add-options" style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem' }}>Cliente:</span>
            <select value={selectedClient} onChange={e => setSelectedClient(e.target.value)}>
              <option value="">— selecionar cliente —</option>
              {[...(commissions.clients ?? [])].sort((a,b) => (a.name || '').localeCompare(b.name || ''))
                // o código (iniciais) se repete entre clientes, então não serve de key:
                // key repetida faz o React duplicar opções quando a lista muda
                .map((c, i) => (
                  <option key={`${c.name}:${i}`} value={c.name}>{c.name}</option>
                ))}
            </select>
          </label>

          <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem' }}>Serviço:</span>
            <select value={selectedService} onChange={e => setSelectedService(e.target.value)}>
              <option value="">— tipo de serviço —</option>
              {Object.entries(GALLERY_CATEGORY_LABELS).map(([k, lab]) => (
                <option key={k} value={k}>{lab}</option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem' }}>Etapa:</span>
            <select value={selectedStage} onChange={e => setSelectedStage(e.target.value)}>
              {COLUMNS.map(c => (
                <option key={c} value={c}>{COLUMN_LABELS[c] ?? c}</option>
              ))}
            </select>
          </label>

          <label className="admin-pay-field">
            <span>Valor recebido (opcional)</span>
            <span className="admin-pay-inputs">
              <select
                value={payment.currency}
                onChange={e => setPayment(p => ({ ...p, currency: e.target.value }))}
                aria-label="Moeda"
              >
                <option value="USD">US$</option>
                <option value="BRL">R$</option>
              </select>
              <input
                type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00"
                value={payment.amount}
                onChange={e => { setPayment(p => ({ ...p, amount: e.target.value })); setPaymentMsg({ type: '', text: '' }) }}
              />
              <input
                type="date" max={todayISO()} value={payment.date}
                onChange={e => setPayment(p => ({ ...p, date: e.target.value }))}
                aria-label="Data do recebimento"
              />
            </span>
          </label>

          <button className="admin-add-stage-btn" onClick={() => addItem(selectedStage)}>Adicionar na etapa selecionada</button>
        </div>
        {paymentMsg.text && (
          <p className={paymentMsg.type === 'ok' ? 'admin-success' : 'admin-error'}>{paymentMsg.text}</p>
        )}
        <div className="admin-kanban">
        
        {COLUMNS.map(field => (
          <div
            key={field}
            className="admin-column"
            onDragOver={e => e.preventDefault()}
            onDrop={() => onDropColumn(field)}
          >
            <div className="admin-column-header">
              <h2>{COLUMN_LABELS[field]}</h2>
              <span className="admin-counter">{commissions[field]?.length ?? 0}</span>
            </div>
            <div className="admin-input-row">
              <input
                placeholder="Nome..."
                value={input[field].name}
                onChange={e => setInput(p => ({ ...p, [field]: { ...p[field], name: e.target.value } }))}
                onKeyDown={e => e.key === 'Enter' && addItem(field)}
              />
              <input
                type="number" placeholder="Qtd" min="1" max="99"
                value={input[field].qty}
                onChange={e => setInput(p => ({ ...p, [field]: { ...p[field], qty: e.target.value } }))}
                style={{ width: '60px' }}
              />
              <button onClick={() => addItem(field)}>+</button>
            </div>
            <ul className="admin-list">
              {(() => {
                const all = commissions[field] ?? []
                const showAll = field === 'concluidos' ? expandedCompleted : true
                const items = showAll ? all : all.slice(0, 10)
                return items.map((item, i) => {
                  // when slicing, keep original index for removal accuracy
                  const originalIndex = showAll ? i : i
                  return (
                    <li
                      key={i}
                      draggable
                      onDragStart={() => onKanbanDragStart(field, originalIndex)}
                      className={`admin-card ${dragging?.field === field && dragging?.index === originalIndex ? 'dragging' : ''}`}
                    >
                      <span>⠿ {item}</span>
                      <button className="admin-remove" onClick={() => removeItem(field, originalIndex)}>✕</button>
                    </li>
                  )
                })
              })()}
            </ul>
            {field === 'concluidos' && (commissions.concluidos?.length ?? 0) > 10 && (
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
                <button className="admin-more-btn" onClick={() => setExpandedCompleted(prev => !prev)}>
                  {expandedCompleted ? 'Ver menos' : `Ver mais (${(commissions.concluidos?.length ?? 0) - 10})`}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

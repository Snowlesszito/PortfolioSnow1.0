import { useEffect, useMemo, useState } from 'react'
import {
  addEntry, dailyTotals, exportYearCSV, fmtBRL, fmtDate, fmtRate, fmtUSD, getPtaxForDay, getPtaxForReceipt,
  loadEntries, monthlyTotals, MONTHS_PT, removeEntry, SERVICE_LABELS, sumBRL, todayISO,
} from '../../services/finance'
import './FinancePanel.css'

const EMPTY_FORM = {
  date: todayISO(), client: '', service: '', description: '', currency: 'USD', amount: '', manualRate: '',
}

function RatePreview({ form }) {
  const [state, setState] = useState({ key: '', tax: null, day: null, taxError: '' })
  const key = form.currency === 'USD' && form.date ? form.date : ''

  useEffect(() => {
    if (!key) return
    let alive = true
    // cotação do imposto (regra da Receita) e cotação do dia (só referência)
    Promise.allSettled([getPtaxForReceipt(key), getPtaxForDay(key)]).then(([tax, day]) => {
      if (!alive) return
      setState({
        key,
        tax: tax.status === 'fulfilled' ? tax.value : null,
        day: day.status === 'fulfilled' ? day.value : null,
        taxError: tax.status === 'rejected' ? tax.reason.message : '',
      })
    })
    return () => { alive = false }
  }, [key])

  if (form.currency !== 'USD') return null
  const loading = state.key !== key
  const amount = Number(form.amount) || 0
  const manual = Number(form.manualRate) > 0 ? Number(form.manualRate) : null
  const rate = manual ?? state.tax?.rate

  return (
    <div className="fin-preview" aria-live="polite">
      {loading && <span className="skeleton fin-preview-skel" aria-hidden="true" />}
      {!loading && state.taxError && !manual && (
        <p className="fin-preview-error">
          Não consegui buscar a PTAX ({state.taxError}). Informe a cotação manualmente acima.
        </p>
      )}
      {!loading && rate && (
        <div className="fin-rates">
          <div className="fin-rate fin-rate--tax">
            <span className="fin-rate-label">Para o imposto</span>
            <span>
              {manual
                ? <>Cotação manual: <strong>R$ {fmtRate(manual)}</strong></>
                : <>PTAX compra de <strong>{fmtDate(state.tax.rateDate)}</strong>: <strong>R$ {fmtRate(rate)}</strong></>}
            </span>
            {amount > 0 && <span className="fin-rate-total">{fmtUSD(amount)} = <strong>{fmtBRL(amount * rate)}</strong></span>}
          </div>
          {state.day && (
            <div className="fin-rate fin-rate--day">
              <span className="fin-rate-label">No dia (referência)</span>
              <span>PTAX compra de <strong>{fmtDate(state.day.rateDate)}</strong>: <strong>R$ {fmtRate(state.day.rate)}</strong></span>
              {amount > 0 && <span className="fin-rate-total">{fmtUSD(amount)} ≈ <strong>{fmtBRL(amount * state.day.rate)}</strong></span>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function MonthChart({ totals, selected, onSelect, year }) {
  const max = Math.max(...totals.map(t => t.brl), 0)
  return (
    <div className="fin-chart">
      <div className="fin-chart-scale" aria-hidden="true">
        <span>{fmtBRL(max)}</span>
        <span>R$ 0</span>
      </div>
      <ol className="fin-chart-bars" aria-label={`Recebido por mês em ${year}`}>
        {totals.map((t, i) => {
          const h = max > 0 ? Math.max((t.brl / max) * 100, t.brl > 0 ? 2 : 0) : 0
          const label = `${MONTHS_PT[i]} ${year}: ${fmtBRL(t.brl)}, ${t.count} ${t.count === 1 ? 'lançamento' : 'lançamentos'}`
          return (
            <li key={i}>
              <button
                type="button"
                className={`fin-bar${selected === i + 1 ? ' is-selected' : ''}`}
                onClick={() => onSelect(selected === i + 1 ? null : i + 1)}
                aria-pressed={selected === i + 1}
                aria-label={label}
              >
                <span className="fin-bar-fill" style={{ height: `${h}%` }} />
                <span className="fin-bar-tip" role="tooltip">
                  <strong>{MONTHS_PT[i]} {year}</strong>
                  {fmtBRL(t.brl)}
                  <small>{t.count} {t.count === 1 ? 'lançamento' : 'lançamentos'}</small>
                </span>
              </button>
              <span className="fin-bar-label" aria-hidden="true">{MONTHS_PT[i]}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function FinancePanel({ clients = [], refreshKey = 0 }) {
  const [entries, setEntries] = useState(null) // null = carregando
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [formMsg, setFormMsg] = useState({ type: '', text: '' })
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)

  useEffect(() => {
    let alive = true
    loadEntries()
      .then(list => alive && setEntries(list))
      .catch(err => {
        if (!alive) return
        setEntries([])
        setLoadError(err.code === 'permission-denied'
          ? 'denied'
          : `Não consegui carregar os recebimentos: ${err.message}`)
      })
    return () => { alive = false }
  }, [refreshKey])

  const list = useMemo(() => entries ?? [], [entries])
  const years = useMemo(() => {
    const set = new Set(list.map(e => Number(e.date.slice(0, 4))))
    set.add(new Date().getFullYear())
    return [...set].sort((a, b) => b - a)
  }, [list])

  const yearEntries = list.filter(e => e.date.startsWith(`${year}-`))
  const months = monthlyTotals(list, year)
  const monthPrefix = month ? `${year}-${String(month).padStart(2, '0')}-` : null
  const shown = monthPrefix ? yearEntries.filter(e => e.date.startsWith(monthPrefix)) : yearEntries
  const days = month ? dailyTotals(list, year, month) : []
  const today = todayISO()
  const todayTotal = sumBRL(list.filter(e => e.date === today))
  const yearUSD = yearEntries.filter(e => e.currency === 'USD').reduce((t, e) => t + e.amount, 0)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setFormMsg({ type: '', text: '' })
    try {
      const entry = await addEntry(form)
      setEntries(prev => [entry, ...(prev ?? [])].sort((a, b) => b.date.localeCompare(a.date)))
      setForm(f => ({ ...EMPTY_FORM, date: f.date, currency: f.currency }))
      setFormMsg({ type: 'ok', text: `Recebimento de ${fmtBRL(entry.amountBRL)} registrado.` })
    } catch (err) {
      setFormMsg({ type: 'error', text: err.code === 'permission-denied'
        ? 'Sem permissão para gravar. Adicione a regra de segurança da coleção finance_entries.'
        : err.message })
    } finally {
      setSaving(false)
    }
  }

  async function remove(entry) {
    const ok = window.confirm(`Apagar o recebimento de ${fmtBRL(entry.amountBRL)} (${entry.client || 'sem cliente'}, ${fmtDate(entry.date)})? Isso não pode ser desfeito.`)
    if (!ok) return
    await removeEntry(entry.id)
    setEntries(prev => prev.filter(e => e.id !== entry.id))
  }

  const loading = entries === null

  return (
    <div className="admin-page fin">
      <div className="admin-header">
        <div>
          <h1>Finanças</h1>
          <p className="admin-lede">Recebimentos das comissões, convertidos para real, prontos para o imposto de renda.</p>
        </div>
        <button type="button" className="admin-btn" onClick={() => exportYearCSV(list, year)} disabled={!yearEntries.length}>
          Exportar {year} (CSV)
        </button>
      </div>

      <div className="fin-note">
        <strong>Como a conversão é feita:</strong> valores em dólar usam a cotação de <em>compra</em> (PTAX) do
        Banco Central do último dia útil da 1ª quinzena do mês anterior ao recebimento, regra da Receita para
        rendimentos em moeda estrangeira. Rendimentos do exterior entram no carnê-leão mês a mês. Confirme o
        enquadramento com seu contador.
      </div>

      {loadError === 'denied' && (
        <div className="admin-error fin-rules">
          <p>O Firestore negou acesso à coleção <code>finance_entries</code>. No Firebase Console → Firestore → Regras, adicione (trocando pelo UID da sua conta, em Authentication):</p>
          <pre>{`match /finance_entries/{id} {
  allow read, write: if request.auth != null
                     && request.auth.uid == "SEU_UID";
}`}</pre>
        </div>
      )}
      {loadError && loadError !== 'denied' && <p className="admin-error">{loadError}</p>}

      {/* ── formulário ── */}
      <form className="admin-section fin-form" onSubmit={submit}>
        <h2>Registrar recebimento</h2>
        <div className="fin-grid">
          <label>
            <span>Data do recebimento</span>
            <input type="date" required value={form.date} max={today} onChange={e => set('date', e.target.value)} />
          </label>
          <label>
            <span>Cliente</span>
            <input list="fin-clients" placeholder="Nome do cliente" value={form.client} onChange={e => set('client', e.target.value)} />
            <datalist id="fin-clients">
              {/* o código (iniciais) se repete entre clientes: não usar como key */}
              {clients.map((c, i) => <option key={`${c.name}:${i}`} value={c.name} />)}
            </datalist>
          </label>
          <label>
            <span>Serviço</span>
            <select value={form.service} onChange={e => set('service', e.target.value)}>
              <option value="">—</option>
              {Object.entries(SERVICE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label className="fin-grid-wide">
            <span>Descrição (opcional)</span>
            <input placeholder="Ex.: 2 thumbnails, VGen" value={form.description} onChange={e => set('description', e.target.value)} />
          </label>

          <fieldset className="fin-currency">
            <legend>Moeda</legend>
            {['USD', 'BRL'].map(c => (
              <label key={c} className={form.currency === c ? 'is-on' : ''}>
                <input type="radio" name="currency" value={c} checked={form.currency === c} onChange={() => set('currency', c)} />
                {c === 'USD' ? 'Dólar (US$)' : 'Real (R$)'}
              </label>
            ))}
          </fieldset>
          <label>
            <span>Valor ({form.currency === 'USD' ? 'US$' : 'R$'})</span>
            <input type="number" required min="0.01" step="0.01" inputMode="decimal" placeholder="0,00"
              value={form.amount} onChange={e => set('amount', e.target.value)} />
          </label>
          {form.currency === 'USD' && (
            <label>
              <span>Cotação manual (opcional)</span>
              <input type="number" min="0" step="0.0001" placeholder="Usar PTAX" value={form.manualRate}
                onChange={e => set('manualRate', e.target.value)} />
            </label>
          )}
        </div>

        <RatePreview form={form} />

        <div className="fin-form-actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? 'Salvando…' : 'Registrar recebimento'}
          </button>
          {formMsg.text && <p className={formMsg.type === 'ok' ? 'admin-success' : 'admin-error'}>{formMsg.text}</p>}
        </div>
      </form>

      {/* ── resumo ── */}
      <div className="fin-toolbar">
        <h2>Histórico</h2>
        <label className="fin-year">
          <span>Ano</span>
          <select value={year} onChange={e => { setYear(Number(e.target.value)); setMonth(null) }}>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
      </div>

      <ul className="fin-stats">
        <li className="fin-stat">
          <span>Total em {year}</span>
          {loading ? <span className="skeleton fin-stat-skel" /> : <strong>{fmtBRL(sumBRL(yearEntries))}</strong>}
          {!loading && yearUSD > 0 && <small>{fmtUSD(yearUSD)} recebidos em dólar</small>}
        </li>
        <li className="fin-stat">
          <span>{month ? `${MONTHS_PT[month - 1]} ${year}` : 'Mês'}</span>
          {loading ? <span className="skeleton fin-stat-skel" /> : <strong>{month ? fmtBRL(months[month - 1].brl) : '—'}</strong>}
          {!loading && month && <small>{months[month - 1].count} lançamentos</small>}
        </li>
        <li className="fin-stat">
          <span>Hoje</span>
          {loading ? <span className="skeleton fin-stat-skel" /> : <strong>{fmtBRL(todayTotal)}</strong>}
        </li>
        <li className="fin-stat">
          <span>Lançamentos em {year}</span>
          {loading ? <span className="skeleton fin-stat-skel" /> : <strong>{yearEntries.length}</strong>}
        </li>
      </ul>

      <section className="admin-section">
        <div className="fin-section-head">
          <h2>Por mês</h2>
          <p>Clique num mês para ver os dias e os lançamentos dele.</p>
        </div>
        {loading ? <div className="skeleton fin-chart-skel" /> : (
          <MonthChart totals={months} selected={month} onSelect={setMonth} year={year} />
        )}
      </section>

      <div className="fin-split">
        <section className="admin-section">
          <h2>Por dia {month ? `· ${MONTHS_PT[month - 1]}` : ''}</h2>
          {!month && <p className="admin-info-text">Escolha um mês no gráfico.</p>}
          {month && !days.length && <p className="admin-info-text">Nenhum recebimento neste mês.</p>}
          {month && days.length > 0 && (
            <ul className="fin-days">
              {days.map(d => (
                <li key={d.date}>
                  <span>{fmtDate(d.date)}</span>
                  <strong>{fmtBRL(d.brl)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-section">
          <div className="fin-section-head">
            <h2>Lançamentos {month ? `de ${MONTHS_PT[month - 1]}` : `de ${year}`}</h2>
            {month && <button type="button" className="admin-link" onClick={() => setMonth(null)}>Ver o ano inteiro</button>}
          </div>
          {loading ? <div className="skeleton fin-table-skel" /> : !shown.length ? (
            <p className="admin-info-text">Nada registrado ainda. Os recebimentos aparecem aqui assim que você registrar.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table fin-table">
                <thead>
                  <tr><th>Data</th><th>Cliente</th><th>Serviço</th><th>Original</th><th>Cotação do imposto</th><th>Em R$ (imposto)</th><th><span className="sr-only">Ações</span></th></tr>
                </thead>
                <tbody>
                  {shown.map(e => (
                    <tr key={e.id}>
                      <td>{fmtDate(e.date)}</td>
                      <td>{e.client || '—'}{e.description && <small>{e.description}</small>}</td>
                      <td>{SERVICE_LABELS[e.service] ?? '—'}</td>
                      <td>{e.currency === 'USD' ? fmtUSD(e.amount) : fmtBRL(e.amount)}</td>
                      <td>
                        {e.currency === 'USD' ? <>R$ {fmtRate(e.rate)}<small>{e.rateSource === 'manual' ? 'manual' : `PTAX ${fmtDate(e.rateDate)}`}</small></> : '—'}
                      </td>
                      <td>
                        <strong>{fmtBRL(e.amountBRL)}</strong>
                        {e.dayBRL != null && <small title={`PTAX compra de ${fmtDate(e.dayRateDate)}: R$ ${fmtRate(e.dayRate)}`}>no dia: {fmtBRL(e.dayBRL)}</small>}
                      </td>
                      <td><button type="button" className="admin-remove" onClick={() => remove(e)} aria-label="Apagar lançamento">✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

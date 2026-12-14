import { useState, useEffect } from 'react'
import { DEFAULT_REVIEWS, loadReviews, saveReviews } from '../../services/reviews'

const TAGS = [...new Set(DEFAULT_REVIEWS.flatMap(r => r.tags))]
const EMPTY = { id: null, name: '', date: '', text: '', avatar: '', tags: [] }

const currentMonth = () => new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

// ─── aba Reviews: criar, editar, ordenar e remover as reviews do site ─────────

export default function ReviewsSection({ hidden }) {
  const [reviews, setReviews] = useState(null) // null enquanto carrega
  const [form,    setForm]    = useState(EMPTY)
  const [busy,    setBusy]    = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    let active = true
    loadReviews()
      .then(items => { if (active) setReviews(items) })
      .catch(err => {
        console.warn('[admin] reviews load failed', err)
        // sem a lista salva não dá para editar: salvar apagaria o que está no banco
        if (active) setMessage({ type: 'error', text: 'Não foi possível carregar as reviews. Recarregue a página.' })
      })
    return () => { active = false }
  }, [])

  async function persist(list, okText) {
    setBusy(true)
    try {
      await saveReviews(list)
      setReviews(list)
      setMessage({ type: 'success', text: okText })
      return true
    } catch (err) {
      console.error('[admin] saveReviews failed', err)
      setMessage({ type: 'error', text: 'Falha ao salvar. Nada foi alterado, tente de novo.' })
      return false
    } finally {
      setBusy(false)
    }
  }

  const change = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const toggleTag = tag => setForm(f => ({
    ...f,
    tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
  }))

  async function submit(e) {
    e.preventDefault()
    const review = {
      id:     form.id ?? crypto.randomUUID(),
      name:   form.name.trim(),
      date:   form.date.trim() || currentMonth(),
      text:   form.text.trim(),
      avatar: form.avatar.trim() || null,
      tags:   form.tags,
    }
    if (!review.name) { setMessage({ type: 'error', text: 'Informe o nome.' }); return }

    const list = form.id
      ? reviews.map(r => (r.id === form.id ? review : r))
      : [review, ...reviews]
    if (await persist(list, form.id ? 'Review atualizada.' : 'Review criada.')) setForm(EMPTY)
  }

  function edit(r) {
    setForm({ id: r.id, name: r.name ?? '', date: r.date ?? '', text: r.text ?? '', avatar: r.avatar ?? '', tags: r.tags ?? [] })
    setMessage({ type: '', text: '' })
    window.scrollTo({ top: 0 })
  }

  async function remove(r) {
    if (!window.confirm(`Remover a review de ${r.name || 'Client'}?`)) return
    const ok = await persist(reviews.filter(x => x.id !== r.id), 'Review removida.')
    if (ok && form.id === r.id) setForm(EMPTY)
  }

  function move(index, step) {
    const list = [...reviews]
    ;[list[index], list[index + step]] = [list[index + step], list[index]]
    persist(list, 'Ordem salva.')
  }

  const loading = reviews === null

  return (
    <div className="admin-page" hidden={hidden}>
      <div className="admin-header">
        <h1>Reviews</h1>
      </div>

      {message.text && (
        <p className={`admin-${message.type}`} role="status" style={{ marginBottom: '1rem' }}>{message.text}</p>
      )}

      <form className="admin-section admin-review-form" onSubmit={submit}>
        <h2>{form.id ? 'Editar review' : 'Nova review'}</h2>

        <div className="admin-client-row">
          <input aria-label="Nome" placeholder="Nome" value={form.name} onChange={e => change('name', e.target.value)} />
          <input aria-label="Data" placeholder="Data (ex: Dec 2026; vazio = mês atual)" value={form.date} onChange={e => change('date', e.target.value)} />
        </div>
        <textarea aria-label="Texto" placeholder="Texto da review (em inglês)" rows={4} value={form.text} onChange={e => change('text', e.target.value)} />
        <input aria-label="URL da foto" type="url" placeholder="URL da foto de perfil (opcional)" value={form.avatar} onChange={e => change('avatar', e.target.value)} />

        <fieldset className="admin-review-tags">
          <legend>Destaques (o site mostra 4 e resume o resto em +N)</legend>
          {TAGS.map(tag => (
            <label key={tag}>
              <input type="checkbox" checked={form.tags.includes(tag)} onChange={() => toggleTag(tag)} />
              {tag}
            </label>
          ))}
        </fieldset>

        <div className="admin-review-actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={loading || busy}>
            {form.id ? 'Salvar alterações' : 'Criar review'}
          </button>
          {form.id && <button type="button" className="admin-btn" onClick={() => setForm(EMPTY)}>Cancelar</button>}
        </div>
      </form>

      <div className="admin-section">
        <h2>No site{loading ? '' : ` (${reviews.length})`}</h2>
        {loading && !message.text && <div className="skeleton" style={{ height: 120 }} aria-label="Carregando" />}
        {reviews?.length === 0 && <p className="admin-info-text">Nenhuma review. A seção some do site.</p>}

        <ul className="admin-review-list">
          {reviews?.map((r, i) => (
            <li key={r.id}>
              <div>
                <strong>{r.name || 'Client'}</strong> · {r.date}
                {r.text && <p>{r.text}</p>}
              </div>
              <div className="admin-review-actions">
                <button type="button" className="admin-remove" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Subir">↑</button>
                <button type="button" className="admin-remove" disabled={busy || i === reviews.length - 1} onClick={() => move(i, 1)} aria-label="Descer">↓</button>
                <button type="button" className="admin-btn" disabled={busy} onClick={() => edit(r)}>Editar</button>
                <button type="button" className="admin-btn" disabled={busy} onClick={() => remove(r)}>Remover</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

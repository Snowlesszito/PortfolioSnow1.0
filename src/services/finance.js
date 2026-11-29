/**
 * finance.js — registro de recebimentos de comissões (para o imposto de renda).
 *
 * Firestore: coleção `finance_entries` (PRIVADA — ver regra de segurança no fim).
 * Cada documento:
 *   {
 *     date:        'YYYY-MM-DD'   data em que o dinheiro foi recebido
 *     client:      string
 *     service:     'thumbnails' | 'keyarts' | 'promocional' | 'profiles' | ''
 *     description: string
 *     currency:    'BRL' | 'USD'
 *     amount:      number         valor na moeda original
 *     rate:        number         reais por 1 USD (1 quando já é BRL)
 *     rateDate:    'YYYY-MM-DD'   dia da cotação usada
 *     rateSource:  'ptax' | 'manual' | 'brl'
 *     amountBRL:   number         valor convertido, em reais (É O QUE VALE PARA O IMPOSTO)
 *     dayRate:     number|null    referência: PTAX compra do dia do recebimento
 *     dayRateDate: 'YYYY-MM-DD'   (ou o último dia útil antes dele)
 *     dayBRL:      number|null    referência: valor no câmbio do dia (≈ o que entrou na conta)
 *     createdAt:   timestamp
 *   }
 *
 * Conversão USD → BRL (regra da Receita Federal para rendimentos recebidos em
 * moeda estrangeira, IN SRF 208/2002, art. 6º): cotação de COMPRA do dólar
 * (PTAX, Banco Central) do ÚLTIMO DIA ÚTIL DA 1ª QUINZENA DO MÊS ANTERIOR
 * ao do recebimento. Confirme o enquadramento com seu contador.
 *
 * Regra de segurança sugerida (Firebase Console → Firestore → Regras):
 *   match /finance_entries/{id} {
 *     allow read, write: if request.auth != null && request.auth.uid == "<SEU_UID>";
 *   }
 */

import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'

const COLLECTION = 'finance_entries'

export const SERVICE_LABELS = {
  thumbnails: 'Thumbnail',
  keyarts: 'Key Art',
  promocional: 'Promotional',
  profiles: 'Profile',
}

// ─── datas ────────────────────────────────────────────────────────────────────

const pad = n => String(n).padStart(2, '0')

export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Para um recebimento em 'YYYY-MM-DD', devolve o período 01–15 do mês anterior. */
export function ptaxWindowFor(dateISO) {
  const [y, m] = dateISO.split('-').map(Number)
  const prevY = m === 1 ? y - 1 : y
  const prevM = m === 1 ? 12 : m - 1
  return { year: prevY, month: prevM, from: `${prevY}-${pad(prevM)}-01`, to: `${prevY}-${pad(prevM)}-15` }
}

// ─── cotação PTAX (Banco Central, API pública Olinda) ─────────────────────────

const ptaxCache = new Map()

const toBcbDate = iso => { const [y, m, d] = iso.split('-'); return `${m}-${d}-${y}` }

async function fetchPtaxRange(fromISO, toISO) {
  const url =
    'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/' +
    'CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)' +
    `?@dataInicial='${toBcbDate(fromISO)}'&@dataFinalCotacao='${toBcbDate(toISO)}'` +
    '&$format=json&$select=cotacaoCompra,dataHoraCotacao&$orderby=dataHoraCotacao%20asc'
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Banco Central respondeu ${res.status}`)
  const json = await res.json()
  return json.value ?? []
}

/**
 * Cotação de compra do dólar a usar para um recebimento na data `dateISO`.
 * @returns {Promise<{ rate: number, rateDate: string }>}
 */
export async function getPtaxForReceipt(dateISO) {
  const w = ptaxWindowFor(dateISO)
  const key = `${w.year}-${w.month}`
  if (ptaxCache.has(key)) return ptaxCache.get(key)

  const last = (await fetchPtaxRange(w.from, w.to)).at(-1)
  if (!last) throw new Error('Sem cotação PTAX para esse período.')

  const result = { rate: last.cotacaoCompra, rateDate: last.dataHoraCotacao.slice(0, 10) }
  ptaxCache.set(key, result)
  return result
}

const dayCache = new Map()

/**
 * SÓ REFERÊNCIA (não vale para o imposto): PTAX de compra do dia do recebimento,
 * ou do último dia útil antes dele (fim de semana/feriado). Serve para comparar
 * com o que de fato entrou na conta.
 * @returns {Promise<{ rate: number, rateDate: string }>}
 */
export async function getPtaxForDay(dateISO) {
  if (dayCache.has(dateISO)) return dayCache.get(dateISO)
  const d = new Date(`${dateISO}T12:00:00`)
  d.setDate(d.getDate() - 10) // janela para pular fins de semana e feriados
  const from = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const last = (await fetchPtaxRange(from, dateISO)).at(-1)
  if (!last) throw new Error('Sem cotação PTAX perto dessa data.')
  const result = { rate: last.cotacaoCompra, rateDate: last.dataHoraCotacao.slice(0, 10) }
  dayCache.set(dateISO, result)
  return result
}

// ─── leitura / escrita ────────────────────────────────────────────────────────

export async function loadEntries() {
  const snap = await getDocs(query(collection(db, COLLECTION), orderBy('date', 'desc')))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

const round2 = n => Math.round(n * 100) / 100

/**
 * Registra um recebimento. Para USD, busca a PTAX automaticamente, a menos que
 * `manualRate` seja informado.
 */
export async function addEntry({ date, client, service = '', description = '', currency, amount, manualRate }) {
  const value = Number(amount)
  if (!date || !(value > 0)) throw new Error('Informe a data e um valor maior que zero.')

  let rate = 1
  let rateDate = date
  let rateSource = 'brl'

  if (currency === 'USD') {
    if (manualRate && Number(manualRate) > 0) {
      rate = Number(manualRate)
      rateSource = 'manual'
    } else {
      const ptax = await getPtaxForReceipt(date)
      rate = ptax.rate
      rateDate = ptax.rateDate
      rateSource = 'ptax'
    }
  }

  // referência do dia (não bloqueia o registro se o Banco Central não responder)
  let dayRate = null
  let dayRateDate = null
  if (currency === 'USD') {
    try {
      const day = await getPtaxForDay(date)
      dayRate = day.rate
      dayRateDate = day.rateDate
    } catch { /* fica sem referência; o valor do imposto continua certo */ }
  }

  const entry = {
    date,
    client: client.trim(),
    service,
    description: description.trim(),
    currency,
    amount: round2(value),
    rate,
    rateDate,
    rateSource,
    amountBRL: round2(value * rate),
    dayRate,
    dayRateDate,
    dayBRL: dayRate ? round2(value * dayRate) : null,
    createdAt: serverTimestamp(),
  }
  const ref = await addDoc(collection(db, COLLECTION), entry)
  return { id: ref.id, ...entry }
}

export async function removeEntry(id) {
  await deleteDoc(doc(db, COLLECTION, id))
}

// ─── somas ────────────────────────────────────────────────────────────────────

export const sumBRL = list => round2(list.reduce((t, e) => t + (e.amountBRL || 0), 0))

/** Totais por mês (1–12) de um ano. */
export function monthlyTotals(entries, year) {
  const totals = Array.from({ length: 12 }, () => ({ brl: 0, count: 0 }))
  entries.forEach(e => {
    const [y, m] = e.date.split('-').map(Number)
    if (y !== year) return
    totals[m - 1].brl = round2(totals[m - 1].brl + (e.amountBRL || 0))
    totals[m - 1].count += 1
  })
  return totals
}

/** Totais por dia de um mês: [{ date, brl, count }] em ordem de data. */
export function dailyTotals(entries, year, month) {
  const prefix = `${year}-${pad(month)}-`
  const map = new Map()
  entries.filter(e => e.date.startsWith(prefix)).forEach(e => {
    const cur = map.get(e.date) ?? { date: e.date, brl: 0, count: 0 }
    cur.brl = round2(cur.brl + (e.amountBRL || 0))
    cur.count += 1
    map.set(e.date, cur)
  })
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date))
}

// ─── formatação e exportação ──────────────────────────────────────────────────

export const fmtBRL = n => (n ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const fmtUSD = n => (n ?? 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
export const fmtDate = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}` }
export const fmtRate = n => (n ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })

export const MONTHS_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

/** CSV do ano (separador ";" e vírgula decimal, abre direto no Excel em pt-BR). */
export function exportYearCSV(entries, year) {
  const num = n => String(n ?? '').replace('.', ',')
  const rows = entries
    .filter(e => e.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(e => [
      fmtDate(e.date), e.client, SERVICE_LABELS[e.service] ?? e.service ?? '', e.description ?? '',
      e.currency, num(e.amount), num(e.rate), e.rateDate ? fmtDate(e.rateDate) : '', e.rateSource, num(e.amountBRL),
      num(e.dayRate ?? ''), e.dayRateDate ? fmtDate(e.dayRateDate) : '', num(e.dayBRL ?? ''),
    ])
  const header = ['Data recebimento', 'Cliente', 'Serviço', 'Descrição', 'Moeda', 'Valor original',
    'Cotação do imposto (R$/US$)', 'Data da cotação do imposto', 'Origem da cotação', 'Valor em R$ (imposto)',
    'Cotação do dia - referência', 'Data da cotação do dia', 'Valor em R$ no dia - referência']
  const escape = v => `"${String(v).replace(/"/g, '""')}"`
  const csv = [header, ...rows].map(r => r.map(escape).join(';')).join('\r\n')

  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `recebimentos-${year}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

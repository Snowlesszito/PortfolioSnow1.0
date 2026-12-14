/**
 * reviews.js — reviews de clientes, editáveis pelo painel admin.
 *
 * Firestore: `galleries/reviews` → { items: [{ id, name, avatar, date, text, tags }] }
 * Fica na coleção `galleries` para usar a mesma regra de segurança das artes
 * (leitura pública, escrita só do admin).
 *
 * DEFAULT_REVIEWS vale enquanto nada foi salvo (e é o que vai no HTML do prerender).
 * A ordem da lista é a ordem no site.
 */

import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const ref = () => doc(db, 'galleries', 'reviews')

/** Devolve a lista salva, ou DEFAULT_REVIEWS se nunca foi salva. Lança se a leitura falhar. */
export async function loadReviews() {
  const snap = await getDoc(ref())
  const items = snap.exists() ? snap.data().items : null
  return Array.isArray(items) ? items : DEFAULT_REVIEWS
}

export async function saveReviews(items) {
  await setDoc(ref(), { items })
}

/*
 * Reviews reais de clientes, copiadas como foram escritas.
 * Ordem: da mais recente para a mais antiga.
 */
export const DEFAULT_REVIEWS = [
  { id: 'r-yokasiri', name: 'yokasiri', avatar: null, date: 'Nov 2026', text: '', tags: [] },
  {
    id: 'r-zighjace', name: 'ZighJace', avatar: null, date: 'Oct 2026',
    text: 'Absolutely will be coming back! I gave what I wanted and they were able to bring what I wanted to life',
    tags: ['Clear communication', 'Proactive updates', 'Very responsive', 'Attentive to details', 'Amazing skills', 'Professional', 'Great value', 'On time delivery'],
  },
  {
    id: 'r-traid', name: 'Traid', avatar: null, date: 'Sep 2026',
    text: "One of the best Minecraft Renders I've seen! Definitely a go to if you need a thumbnail done.",
    tags: ['On time delivery', 'Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Above and beyond'],
  },
  {
    id: 'r-lookiemc', name: 'LookieMC', avatar: null, date: 'Sep 2026',
    text: 'this guy is the shit. SNOWLESS IS THE GOAT!!',
    tags: ['On time delivery', 'Professional', 'Great value', 'Clear communication', 'Very responsive', 'Proactive updates', 'Above and beyond', 'Attentive to details', 'Amazing skills'],
  },
  {
    id: 'r-quartzlegacy', name: 'quartzlegacy', avatar: null, date: 'Aug 2026',
    text: 'I love the results, very much worth the cost!',
    tags: ['Professional', 'Amazing skills', 'Clear communication', 'Very responsive'],
  },
  {
    id: 'r-basic-fortress', name: 'Basic_Fortress', avatar: null, date: 'Jul 2026',
    text: 'Really chill guy, understanding and very very hard worker',
    tags: ['Professional', 'Great value', 'Proactive updates', 'Very responsive'],
  },
  {
    id: 'r-luckyrng', name: 'LuckyRNG', avatar: null, date: 'Jun 2026',
    text: 'Amazing work! Definitely recommend! Such a flexible and create artist!!!',
    tags: ['On time delivery', 'Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Receptive to feedback', 'Attentive to details', 'Above and beyond'],
  },
  {
    id: 'r-lowqkrylo', name: 'LowQKrylo', avatar: null, date: 'Jun 2026', text: '',
    tags: ['On time delivery', 'Professional', 'Amazing skills'],
  },
  {
    id: 'r-iitzviridian', name: 'iiTzViridian', avatar: null, date: 'Nov 2025',
    text: 'Very underrated designer, they were able to replicate all my thoughts perfectly and encapsulate the feel I wanted for what I commissioned, expect me to commission more!',
    tags: ['Professional', 'Amazing skills', 'Great value', 'Clear communication', 'Proactive updates', 'Very responsive', 'Above and beyond', 'Attentive to details', 'Receptive to feedback'],
  },
]

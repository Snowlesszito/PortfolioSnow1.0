// Só para o painel admin (carregado sob demanda): login, Storage e checagem de acesso.
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'
import { collection, getDocs, limit, query } from 'firebase/firestore'
import { app, db } from './firebase'

export const auth = getAuth(app)
export const storage = getStorage(app)

/*
 * Quem pode usar o painel é decidido só pelo Firebase (regras do Firestore e
 * do Storage, no servidor). O site não guarda nem compara email nenhum.
 * Para saber se a conta logada tem acesso, tenta ler 1 documento da coleção
 * privada `finance_entries`, que as regras só liberam para o admin.
 * Retorna 'ok', 'denied' (sem permissão) ou 'error' (rede ou outro problema).
 */
export async function checkAdminAccess() {
  try {
    await getDocs(query(collection(db, 'finance_entries'), limit(1)))
    return 'ok'
  } catch (err) {
    return err?.code === 'permission-denied' ? 'denied' : 'error'
  }
}

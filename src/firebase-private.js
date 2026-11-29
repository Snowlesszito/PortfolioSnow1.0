// Só para o painel admin (carregado sob demanda): login e Storage.
import { getAuth } from 'firebase/auth'
import { getStorage } from 'firebase/storage'
import { app } from './firebase'

export const auth = getAuth(app)
export const storage = getStorage(app)

// Único email com acesso ao painel. Vem do .env / GitHub Secrets (VITE_ADMIN_EMAIL),
// nunca escrito no código. Sem a variável, ninguém entra.
const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase()

export const isAdminConfigured = ADMIN_EMAIL !== ''

// conta Google do dono, com email confirmado pelo Google
export const isAdminUser = user =>
  isAdminConfigured &&
  !!user?.email &&
  user.emailVerified === true &&
  user.email.toLowerCase() === ADMIN_EMAIL

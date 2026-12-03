import type { Role } from '../types/api.types'

// La sesion vive en localStorage para sobrevivir a un F5.
// (Decision del equipo: el token expira en pocas horas y la API valida firma, emisor y vencimiento.)
export interface Session {
  token: string
  expiresAt: string
  role: Role
  fullName: string
  email: string
  enterpriseId: string | null      // empleados de un taller
  customerAccountId: string | null // compradores (rol Customer)
}

const KEY = 'fixnseven.session'
const ACTIVITY_KEY = 'fixnseven.lastActivity'
export const SESSION_EXPIRED_EVENT = 'fixnseven:session-expired'

// Ultima actividad del usuario (compartida entre pestañas) para cerrar la sesion por inactividad
export function touchActivity(at: number = Date.now()): void {
  try { localStorage.setItem(ACTIVITY_KEY, String(at)) } catch { /* modo privado: se ignora */ }
}

export function readLastActivity(): number | null {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    const value = raw === null ? NaN : Number(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Session
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function writeSession(session: Session): void {
  localStorage.setItem(KEY, JSON.stringify(session))
  touchActivity()
}

export function clearSession(): void {
  localStorage.removeItem(KEY)
}

// Lee los claims del JWT (solo para mostrar el nombre; la seguridad la hace la API)
export function decodeJwt(token: string): Record<string, unknown> {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(payload).split('').map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''),
    )
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return {}
  }
}

const CLAIM_NAME = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
const CLAIM_EMAIL = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'

export function sessionFromToken(token: string, expiresAt: string, role: Role): Session {
  const claims = decodeJwt(token)
  const text = (...keys: string[]) => {
    for (const k of keys) if (typeof claims[k] === 'string') return claims[k] as string
    return ''
  }
  return {
    token,
    expiresAt,
    role,
    fullName: text('unique_name', 'name', CLAIM_NAME),
    email: text('email', CLAIM_EMAIL),
    enterpriseId: text('enterprise_id') || null,
    customerAccountId: text('customer_account_id') || null,
  }
}

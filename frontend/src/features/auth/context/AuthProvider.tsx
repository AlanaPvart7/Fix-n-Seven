import { useEffect, useState, type ReactNode } from 'react'
import {
  clearSession, readSession, SESSION_EXPIRED_EVENT, sessionFromToken, writeSession, type Session,
} from '../../../shared/auth/sessionStore'
import { customerLoginAsync, customerRegisterAsync, loginAsync, registerEnterpriseAsync } from '../api/authApi'
import type { LoginRequestDto, RegisterCustomerRequestDto, RegisterEnterpriseRequestDto } from '../types/auth.types'
import { AuthContext, type SessionEndReason } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => readSession())
  const [sessionEnded, setSessionEnded] = useState<SessionEndReason>(null)

  // El interceptor de Axios avisa cuando la API responde 401: se cierra la sesion en toda la app
  useEffect(() => {
    const onExpired = () => {
      setSession(null)
      setSessionEnded('expired')
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [])

  const start = (next: Session): Session => {
    writeSession(next)
    setSession(next)
    setSessionEnded(null)
    return next
  }

  const value = {
    session,
    isAuthenticated: session !== null,
    sessionEnded,
    loginEmployee: async (dto: LoginRequestDto) => {
      const r = await loginAsync(dto)
      return start(sessionFromToken(r.token, r.expiresAt, r.role))
    },
    registerEnterprise: async (dto: RegisterEnterpriseRequestDto) => {
      const r = await registerEnterpriseAsync(dto)
      return start(sessionFromToken(r.token, r.expiresAt, r.role))
    },
    loginCustomer: async (dto: LoginRequestDto) => {
      const r = await customerLoginAsync(dto)
      return start(sessionFromToken(r.token, r.expiresAt, 'Customer'))
    },
    registerCustomer: async (dto: RegisterCustomerRequestDto) => {
      const r = await customerRegisterAsync(dto)
      return start(sessionFromToken(r.token, r.expiresAt, 'Customer'))
    },
    logout: (reason: 'idle' | 'manual' = 'manual') => {
      clearSession()
      setSession(null)
      setSessionEnded(reason === 'idle' ? 'idle' : null)
    },
    updateSessionName: (fullName: string) => {
      if (!session) return
      start({ ...session, fullName })
    },
    dismissExpired: () => setSessionEnded(null),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

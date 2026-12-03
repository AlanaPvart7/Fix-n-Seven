import { createContext } from 'react'
import type { Session } from '../../../shared/auth/sessionStore'
import type { LoginRequestDto, RegisterCustomerRequestDto, RegisterEnterpriseRequestDto } from '../types/auth.types'

export type SessionEndReason = 'expired' | 'idle' | null

// Estado global de autenticacion (Context API)
export interface AuthContextValue {
  session: Session | null
  isAuthenticated: boolean
  sessionEnded: SessionEndReason          // por que se cerro la sesion (para el aviso del login)
  loginEmployee: (dto: LoginRequestDto) => Promise<Session>
  registerEnterprise: (dto: RegisterEnterpriseRequestDto) => Promise<Session>
  loginCustomer: (dto: LoginRequestDto) => Promise<Session>
  registerCustomer: (dto: RegisterCustomerRequestDto) => Promise<Session>
  logout: (reason?: 'idle' | 'manual') => void
  updateSessionName: (fullName: string) => void   // tras editar "Mis datos"
  dismissExpired: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

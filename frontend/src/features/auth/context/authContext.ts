import { createContext } from 'react'
import type { Session } from '../../../shared/auth/sessionStore'
import type { LoginRequestDto, RegisterCustomerRequestDto, RegisterEnterpriseRequestDto } from '../types/auth.types'

// Estado global de autenticacion (Context API)
export interface AuthContextValue {
  session: Session | null
  isAuthenticated: boolean
  sessionExpired: boolean
  loginEmployee: (dto: LoginRequestDto) => Promise<Session>
  registerEnterprise: (dto: RegisterEnterpriseRequestDto) => Promise<Session>
  loginCustomer: (dto: LoginRequestDto) => Promise<Session>
  registerCustomer: (dto: RegisterCustomerRequestDto) => Promise<Session>
  logout: () => void
  dismissExpired: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

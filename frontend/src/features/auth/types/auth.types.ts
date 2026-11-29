import type { Role } from '../../../shared/types/api.types'

// Espejo de FixnSeven.Application.Features.Auth.DTOs
export interface LoginRequestDto {
  email: string
  password: string
}

export interface LoginResponseDto {
  token: string
  expiresAt: string
  role: Role
  enterpriseId: string
}

// Espejo de FixnSeven.Application.Features.Enterprises.DTOs
export interface RegisterEnterpriseRequestDto {
  enterpriseName: string
  enterpriseTypeId: string
  planId: string
  adminFullName: string
  adminEmail: string
  password: string
}

export interface EnterpriseTypeResponseDto {
  id: string
  code: string
  name: string
  description: string
  defaultCertificateDays: number
}

export interface PlanResponseDto {
  id: string
  name: string
  monthlyPriceUsd: number
  maxUsers: number | null
  maxMonthlyOrders: number | null
}

export interface EnterpriseResponseDto {
  id: string
  name: string
  enterpriseType: string
  plan: string
  logoUrl: string | null
  certificateValidityDays: number
}

// Cuenta del comprador (Fase 2)
export interface RegisterCustomerRequestDto {
  email: string
  password: string
  fullName: string
  phone: string | null
}

export interface CustomerLoginResponseDto {
  token: string
  expiresAt: string
  customerAccountId: string
  fullName: string
}

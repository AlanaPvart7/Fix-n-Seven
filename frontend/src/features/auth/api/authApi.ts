import { apiClient } from '../../../shared/api/apiClient'
import type {
  CustomerLoginResponseDto, EnterpriseResponseDto, EnterpriseTypeResponseDto, LoginRequestDto,
  LoginResponseDto, PlanResponseDto, RegisterCustomerRequestDto, RegisterEnterpriseRequestDto,
} from '../types/auth.types'

// POST /api/auth/login  (HU-02)
export const loginAsync = async (dto: LoginRequestDto): Promise<LoginResponseDto> =>
  (await apiClient.post<LoginResponseDto>('/auth/login', dto)).data

// POST /api/enterprises/register  (HU-01): crea la empresa y su Admin, y ya devuelve el token
export const registerEnterpriseAsync = async (dto: RegisterEnterpriseRequestDto): Promise<LoginResponseDto> =>
  (await apiClient.post<LoginResponseDto>('/enterprises/register', dto)).data

// Catalogos publicos para el formulario de registro
export const getEnterpriseTypesAsync = async (): Promise<EnterpriseTypeResponseDto[]> =>
  (await apiClient.get<EnterpriseTypeResponseDto[]>('/enterprise-types')).data

export const getPlansAsync = async (): Promise<PlanResponseDto[]> =>
  (await apiClient.get<PlanResponseDto[]>('/plans')).data

// GET /api/enterprises/me  (Admin)
export const getMyEnterpriseAsync = async (): Promise<EnterpriseResponseDto> =>
  (await apiClient.get<EnterpriseResponseDto>('/enterprises/me')).data

// Comprador final (cuenta global, sin taller)
export const customerLoginAsync = async (dto: LoginRequestDto): Promise<CustomerLoginResponseDto> =>
  (await apiClient.post<CustomerLoginResponseDto>('/auth/customer-login', dto)).data

export const customerRegisterAsync = async (dto: RegisterCustomerRequestDto): Promise<CustomerLoginResponseDto> =>
  (await apiClient.post<CustomerLoginResponseDto>('/auth/customer-register', dto)).data

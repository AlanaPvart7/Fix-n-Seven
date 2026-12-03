// Espejo de FixnSeven.Application.Features.CustomerDevices.DTOs
import type { PublicCertificateResponseDto } from '../../certificates/types/certificate.types'

export interface CustomerDeviceFileResponseDto {
  id: string
  fileName: string
  fileKind: 'Foto' | 'PDF'
  contentType: string
  sizeBytes: number
  isPublic: boolean
}

export interface CustomerDeviceResponseDto {
  id: string
  alias: string | null
  equipmentType: string
  brand: string
  model: string
  certificate: PublicCertificateResponseDto | null
  purchaseDate: string | null      // DateOnly
  accessories: string | null
  publicDescription: string | null
  privateNotes: string | null
  showInPublicView: boolean
  files: CustomerDeviceFileResponseDto[]
  warnings: string[] | null
}

export interface LinkDeviceRequestDto {
  verificationCode: string   // el del QR
  code: string               // codigo privado del dueño o codigo de transferencia
}

export interface UpdateCustomerDeviceRequestDto {
  alias: string | null
  purchaseDate: string | null
  accessories: string | null
  publicDescription: string | null
  privateNotes: string | null
  showInPublicView: boolean
}

export interface TransferCodeResponseDto {
  transferCode: string
  expiresAt: string
}

// Mis datos (MyAccountController)
export interface CustomerProfileResponseDto {
  fullName: string
  email: string
  phone: string | null
  createdAt: string
}

export interface UpdateCustomerProfileRequestDto {
  fullName: string
  phone: string | null
}

export interface ChangeCustomerPasswordRequestDto {
  currentPassword: string
  newPassword: string
}

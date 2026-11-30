// Espejo de FixnSeven.Application.Features.Certificates.DTOs
export type CertificateStatus = 'Vigente' | 'Vencido' | 'Revocado'
export type CertificateGrade = 'Excelente' | 'Bueno' | 'Regular' | 'Reprobado'

export interface CertificateResponseDto {
  id: string
  equipmentId: string
  serviceOrderId: string | null
  grade: CertificateGrade
  score: number
  status: CertificateStatus
  verificationCode: string
  technicianId: string
  technicianName: string
  issuedAt: string
  expiresAt: string
  revokedAt: string | null
  revocationReason: string | null
  observations: string | null
  publicSummary: string | null
  ownerCode: string | null   // solo en la respuesta de POST (una vez)
  warnings: string[] | null
}

export interface PublicOwnerInfoResponseDto {
  purchaseDate: string | null
  accessories: string | null
  description: string | null
  photoUrls: string[]
}

export interface PublicCertificateResponseDto {
  verificationCode: string
  workshopName: string
  technicianName: string
  equipmentType: string
  brand: string
  model: string
  maskedIdentifier: string
  grade: CertificateGrade
  score: number
  status: CertificateStatus
  issuedAt: string
  expiresAt: string
  revokedAt: string | null
  publicSummary: string | null
  ownerInfo: PublicOwnerInfoResponseDto | null
  disclaimer: string
  workshopId: string | null   // solo si el taller aparece en el catalogo publico
}

export interface IssueCertificateRequestDto {
  equipmentId: string
  serviceOrderId: string | null
  grade: CertificateGrade
  score: number
  observations: string | null
  publicSummary: string | null
}

export interface RevokeCertificateRequestDto {
  reason: string
}

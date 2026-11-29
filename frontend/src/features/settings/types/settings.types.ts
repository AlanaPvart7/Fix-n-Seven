// Espejo de FixnSeven.Application.Features.Settings.DTOs
import type { CertificateGrade } from '../../certificates/types/certificate.types'

export interface GradeScaleItemDto {
  grade: CertificateGrade
  minScore: number
  maxScore: number
}

export interface CertificateSettingsResponseDto {
  validityDays: number
  gradeScale: GradeScaleItemDto[]
  isDefaultScale: boolean
}

export interface UpdateCertificateSettingsRequestDto {
  validityDays: number
  gradeScale: GradeScaleItemDto[]
}

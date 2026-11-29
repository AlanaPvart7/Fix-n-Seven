// Espejo de FixnSeven.Application.Features.Reports.DTOs
import type { CertificateResponseDto } from '../../certificates/types/certificate.types'

export type ReportStatus = 'Recibido' | 'EnRevision' | 'Aceptado' | 'Rechazado'
export type ReportReason = 'EstadoDistinto' | 'NivelIncorrecto' | 'DatosErroneos' | 'PosibleFalsificacion' | 'Otro'
export type ReporterType = 'Cliente' | 'Distribuidor'

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  EstadoDistinto: 'El equipo no está en el estado que dice',
  NivelIncorrecto: 'El nivel o puntaje no corresponde',
  DatosErroneos: 'Datos del equipo erróneos',
  PosibleFalsificacion: 'Posible falsificación',
  Otro: 'Otro motivo',
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  Recibido: 'Recibido',
  EnRevision: 'En revisión',
  Aceptado: 'Aceptado',
  Rechazado: 'Rechazado',
}

export interface AttachmentResponseDto {
  id: string
  fileName: string
  fileKind: string   // Foto, PDF, Video o Documento
  contentType: string
  sizeBytes: number
  uploadedAt: string
}

export interface ReportSummaryResponseDto {
  id: string
  certificateId: string
  verificationCode: string
  reason: ReportReason
  reporterType: ReporterType
  reporterName: string
  status: ReportStatus
  attachmentCount: number
  createdAt: string
}

export interface ReportDetailResponseDto {
  id: string
  trackingCode: string
  certificate: CertificateResponseDto
  reason: ReportReason
  description: string
  reporterType: ReporterType
  reporterName: string
  reporterEmail: string
  reporterPhone: string | null
  status: ReportStatus
  resolution: string | null
  resolvedByName: string | null
  attachments: AttachmentResponseDto[]
  createdAt: string
  resolvedAt: string | null
}

export interface ResolveReportRequestDto {
  decision: 'Aceptado' | 'Rechazado'
  resolution: string
  revokeCertificate: boolean
}

// ---- Publico (sin cuenta) ----
export interface CreateReportRequestDto {
  reason: ReportReason
  description: string
  reporterName: string
  reporterEmail: string
  reporterPhone: string | null
}

export interface ReportResponseDto {
  id: string
  trackingCode: string
  status: ReportStatus
  createdAt: string
}

export interface PublicReportStatusResponseDto {
  trackingCode: string
  status: ReportStatus
  resolution: string | null
  attachmentCount: number
  createdAt: string
  resolvedAt: string | null
}

import { apiClient } from '../../../shared/api/apiClient'
import type {
  CertificateResponseDto, IssueCertificateRequestDto, PublicCertificateResponseDto, RevokeCertificateRequestDto,
} from '../types/certificate.types'

// GET /api/public/certificates/{code}  (HU-16, sin token)
export const getPublicCertificateAsync = async (code: string) =>
  (await apiClient.get<PublicCertificateResponseDto>(`/public/certificates/${encodeURIComponent(code)}`)).data

// POST /api/certificates  (HU-14)
export const issueCertificateAsync = async (dto: IssueCertificateRequestDto) =>
  (await apiClient.post<CertificateResponseDto>('/certificates', dto)).data

export const getCertificateAsync = async (id: string) =>
  (await apiClient.get<CertificateResponseDto>(`/certificates/${id}`)).data

// PUT /api/certificates/{id}/revoke -> 204  (HU-15)
export const revokeCertificateAsync = async (id: string, dto: RevokeCertificateRequestDto) => {
  await apiClient.put(`/certificates/${id}/revoke`, dto)
}

// Las fotos publicas del dueno vienen como ruta /api/...: se arma la URL completa
export const publicFileUrl = (path: string) =>
  `${import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')}${path}`

// GET /api/public/certificates/{code}/qr -> imagen PNG del QR (para mostrarlo y compartirlo)
export const certificateQrUrl = (code: string) =>
  `${import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '')}/public/certificates/${encodeURIComponent(code)}/qr`

// Enlace publico del certificado (la misma pagina que abre el QR)
export const certificatePageUrl = (code: string) => `${window.location.origin}/verificar/${encodeURIComponent(code)}`

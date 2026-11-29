import { apiClient } from '../../../shared/api/apiClient'
import type { PagedResponseDto } from '../../../shared/types/api.types'
import type {
  AttachmentResponseDto, CreateReportRequestDto, PublicReportStatusResponseDto, ReportDetailResponseDto,
  ReportResponseDto, ReportStatus, ReportSummaryResponseDto, ResolveReportRequestDto,
} from '../types/report.types'

// ---- Taller ----

// GET /api/reports?status=&page=&pageSize=  (solo Admin)
export const getReportsAsync = async (status: ReportStatus | '', page: number, pageSize = 20) =>
  (await apiClient.get<PagedResponseDto<ReportSummaryResponseDto>>('/reports', {
    params: { status: status || undefined, page, pageSize },
  })).data

// GET /api/reports/{id}  (Admin, o el tecnico de sus certificados)
export const getReportAsync = async (id: string) =>
  (await apiClient.get<ReportDetailResponseDto>(`/reports/${id}`)).data

// GET /api/reports/{id}/attachments/{attachmentId}: se baja como Blob con el token
export const downloadAttachmentAsync = async (reportId: string, attachment: AttachmentResponseDto) => {
  const res = await apiClient.get<Blob>(`/reports/${reportId}/attachments/${attachment.id}`, { responseType: 'blob' })
  const url = URL.createObjectURL(res.data)
  const a = document.createElement('a')
  a.href = url
  a.download = attachment.fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// PUT /api/reports/{id}/review -> 204 (Recibido -> En revision)
export const reviewReportAsync = async (id: string) => {
  await apiClient.put(`/reports/${id}/review`)
}

// PUT /api/reports/{id}/resolve -> 204
export const resolveReportAsync = async (id: string, dto: ResolveReportRequestDto) => {
  await apiClient.put(`/reports/${id}/resolve`, dto)
}

// ---- Publico, sin cuenta ----

// POST /api/public/certificates/{code}/reports -> 201 con el codigo de seguimiento
export const createPublicReportAsync = async (code: string, dto: CreateReportRequestDto) =>
  (await apiClient.post<ReportResponseDto>(`/public/certificates/${encodeURIComponent(code)}/reports`, dto)).data

// POST /api/public/reports/{trackingCode}/attachments  (multipart, campo "file")
export const uploadReportAttachmentAsync = async (trackingCode: string, file: File) => {
  const form = new FormData()
  form.append('file', file)
  return (await apiClient.post<AttachmentResponseDto>(
    `/public/reports/${encodeURIComponent(trackingCode)}/attachments`, form,
    { headers: { 'Content-Type': 'multipart/form-data' } },   // si no, axios lo mandaria como JSON
  )).data
}

// GET /api/public/reports/{trackingCode}
export const getPublicReportStatusAsync = async (trackingCode: string) =>
  (await apiClient.get<PublicReportStatusResponseDto>(`/public/reports/${encodeURIComponent(trackingCode)}`)).data

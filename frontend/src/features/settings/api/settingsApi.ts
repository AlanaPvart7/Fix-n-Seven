import { apiClient } from '../../../shared/api/apiClient'
import type { CertificateSettingsResponseDto, UpdateCertificateSettingsRequestDto } from '../types/settings.types'

// GET /api/certificate-settings  (vigencia y escala de niveles de MI empresa)
export const getCertificateSettingsAsync = async () =>
  (await apiClient.get<CertificateSettingsResponseDto>('/certificate-settings')).data

// PUT /api/certificate-settings -> 204 (solo Admin)
export const updateCertificateSettingsAsync = async (dto: UpdateCertificateSettingsRequestDto) => {
  await apiClient.put('/certificate-settings', dto)
}

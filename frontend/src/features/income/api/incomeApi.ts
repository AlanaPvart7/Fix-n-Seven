import { apiClient } from '../../../shared/api/apiClient'
import type { IncomeGroupBy, IncomeReportResponseDto } from '../types/income.types'

// GET /api/income-reports?from=&to=&groupBy=day|month  (solo Admin, rango maximo un año)
export const getIncomeReportAsync = async (from: string, to: string, groupBy: IncomeGroupBy) =>
  (await apiClient.get<IncomeReportResponseDto>('/income-reports', {
    params: { from: from || undefined, to: to || undefined, groupBy },
  })).data

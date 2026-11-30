// Espejo de FixnSeven.Application.Features.Income.DTOs (HU-21)
export type IncomeGroupBy = 'day' | 'month'

export interface IncomeByPeriodResponseDto {
  periodStart: string    // DateOnly: el dia, o el dia 1 del mes
  closedOrders: number
  revenue: number
  collected: number
}

export interface IncomeByTechnicianResponseDto {
  technicianId: string | null
  technicianName: string
  closedOrders: number
  revenue: number
}

export interface IncomeReportResponseDto {
  from: string
  to: string
  groupBy: IncomeGroupBy
  totalRevenue: number       // ordenes cerradas en el periodo
  totalCollected: number     // pagos recibidos en el periodo
  closedOrders: number
  byTechnician: IncomeByTechnicianResponseDto[]
  byPeriod: IncomeByPeriodResponseDto[]
}

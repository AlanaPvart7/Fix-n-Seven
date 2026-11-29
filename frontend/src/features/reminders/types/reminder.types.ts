// Espejo de FixnSeven.Application.Features.Reminders.DTOs
export interface ReminderResponseDto {
  id: string
  equipmentId: string
  equipmentDescription: string
  identifier: string
  customerName: string | null    // a quien llamar (null si el equipo es del taller)
  customerPhone: string | null
  reason: string
  dueDate: string | null         // DateOnly: "2026-12-01"
  dueUsage: number | null
  currentUsage: number | null
  daysLeft: number | null        // negativo = ya vencio
  isOverdue: boolean
}

export interface CreateReminderRequestDto {
  equipmentId: string
  reason: string
  dueDate: string | null
  dueUsage: number | null
}

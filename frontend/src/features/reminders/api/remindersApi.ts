import { apiClient } from '../../../shared/api/apiClient'
import type { CreateReminderRequestDto, ReminderResponseDto } from '../types/reminder.types'

// GET /api/reminders/upcoming?days=30  (HU-17: vencidos primero, luego los mas cercanos)
export const getUpcomingRemindersAsync = async (days: number) =>
  (await apiClient.get<ReminderResponseDto[]>('/reminders/upcoming', { params: { days } })).data

// POST /api/reminders -> 201
export const createReminderAsync = async (dto: CreateReminderRequestDto) =>
  (await apiClient.post<ReminderResponseDto>('/reminders', dto)).data

// DELETE /api/reminders/{id} -> 204 (ya se llamo al cliente)
export const deleteReminderAsync = async (id: string) => {
  await apiClient.delete(`/reminders/${id}`)
}

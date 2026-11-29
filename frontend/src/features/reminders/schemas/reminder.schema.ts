import { z } from 'zod'
import { hoyHonduras } from '../../../shared/utils/format'

// Espejo de CreateReminderValidator: fecha o horas de uso (al menos una), la fecha no en el pasado
export const reminderSchema = z.object({
  equipmentId: z.string().min(1, 'Indique el equipo.'),
  reason: z
    .string()
    .trim()
    .min(1, 'Indique el motivo del recordatorio.')
    .max(200, 'El motivo no puede pasar de 200 caracteres.'),
  dueDate: z
    .string()
    .refine((v) => v === '' || v >= hoyHonduras(), 'La fecha del recordatorio no puede estar en el pasado.'),
  dueUsage: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d+$/.test(v) && Number(v) > 0), 'Las horas de uso deben ser mayores que 0.'),
}).refine((d) => d.dueDate !== '' || d.dueUsage !== '', {
  message: 'Indique una fecha o unas horas de uso.',
  path: ['dueDate'],
})

export type ReminderSchemaType = z.infer<typeof reminderSchema>

import { z } from 'zod'

// Paso 2 del asistente "Recibir equipo": equipo nuevo.
// Mismas reglas y mensajes que CreateEquipmentValidator (.NET); el dueño se elige en el paso 1.
export const newEquipmentSchema = z.object({
  categoryId: z.string().min(1, 'Elija la categoría del equipo.'),
  identifier: z
    .string()
    .trim()
    .min(1, 'El identificador (IMEI o N° de serie) es obligatorio.')
    .max(60, 'El identificador no puede pasar de 60 caracteres.'),
  brand: z.string().trim().min(1, 'La marca es obligatoria.').max(60, 'La marca no puede pasar de 60 caracteres.'),
  model: z.string().trim().min(1, 'El modelo es obligatorio.').max(60, 'El modelo no puede pasar de 60 caracteres.'),
  currentUsage: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d+$/.test(v), 'El uso actual no puede ser negativo ni tener decimales.'),
})
export type NewEquipmentSchemaType = z.infer<typeof newEquipmentSchema>

// Paso 3: el problema (mismas reglas que CreateOrderValidator)
export const problemSchema = z.object({
  reportedIssue: z
    .string()
    .trim()
    .min(1, 'Describa el problema que reporta el cliente.')
    .max(1000, 'El problema no puede pasar de 1000 caracteres.'),
  receivedCondition: z.string().trim().max(1000, 'No puede pasar de 1000 caracteres.'),
  technicianId: z.string(),
})
export type ProblemSchemaType = z.infer<typeof problemSchema>

import { z } from 'zod'

// Espejo de CreateEquipmentValidator / UpdateEquipmentValidator (.NET)
export const equipmentSchema = z.object({
  ownedByWorkshop: z.boolean(),        // solo del formulario: el equipo es del taller (sin cliente)
  customerId: z.string().nullable(),   // null = equipo propio del taller
  categoryId: z.string().min(1, 'Elija la categoría del equipo.'),
  identifier: z
    .string()
    .trim()
    .min(1, 'El identificador (IMEI o N° de serie) es obligatorio.')
    .max(60, 'El identificador no puede pasar de 60 caracteres.'),
  brand: z.string().trim().min(1, 'La marca es obligatoria.').max(60, 'La marca no puede pasar de 60 caracteres.'),
  model: z.string().trim().min(1, 'El modelo es obligatorio.').max(60, 'El modelo no puede pasar de 60 caracteres.'),
  // El input numerico llega como texto: vacio = sin dato
  currentUsage: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d+$/.test(v), 'El uso actual no puede ser negativo ni tener decimales.'),
}).refine((d) => d.ownedByWorkshop || d.customerId !== null, {
  message: 'Elija el cliente dueño del equipo o marque que es del taller.',
  path: ['customerId'],
})

export type EquipmentSchemaType = z.infer<typeof equipmentSchema>

// Espejo de CreateEquipmentCategoryValidator / UpdateEquipmentCategoryValidator
export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre de la categoría es obligatorio.')
    .max(60, 'El nombre no puede pasar de 60 caracteres.'),
  identifierLabel: z
    .string()
    .trim()
    .min(1, 'Indique cómo se identifica el equipo (IMEI, N° de serie...).')
    .max(40, 'No puede pasar de 40 caracteres.'),
  usageUnit: z.enum(['Fechas', 'Horas'], 'La medida de uso debe ser Fechas u Horas.'),
})

export type CategorySchemaType = z.infer<typeof categorySchema>

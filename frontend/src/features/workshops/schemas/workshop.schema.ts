import { z } from 'zod'

// Espejo de WorkshopProfileValidator (.NET)
export const workshopProfileSchema = z.object({
  description: z.string().trim().max(500, 'La descripción admite hasta 500 caracteres.'),
  city: z.string().trim().max(80, 'La ciudad admite hasta 80 caracteres.'),
  address: z.string().trim().max(200, 'La dirección admite hasta 200 caracteres.'),
  phone: z.string().trim().max(20, 'El teléfono admite hasta 20 caracteres.'),
  whatsApp: z
    .string()
    .trim()
    .max(20, 'El WhatsApp admite hasta 20 caracteres.')
    .refine((v) => v === '' || /^\+?[0-9 -]{8,20}$/.test(v), 'El WhatsApp solo lleva números (puede empezar con + y el código de país).'),
  openingHours: z.string().trim().max(120, 'El horario admite hasta 120 caracteres.'),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  isListed: z.boolean(),
}).superRefine((d, ctx) => {
  if (!d.isListed) return
  if (!d.city) ctx.addIssue({ code: 'custom', path: ['city'], message: 'Para aparecer en el catálogo indique la ciudad.' })
  if (!d.address) ctx.addIssue({ code: 'custom', path: ['address'], message: 'Para aparecer en el catálogo indique la dirección.' })
  if (!d.phone) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Para aparecer en el catálogo indique un teléfono.' })
  if (d.latitude === null) ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'Para aparecer en el catálogo marque la ubicación en el mapa.' })
})

export type WorkshopProfileSchemaType = z.infer<typeof workshopProfileSchema>

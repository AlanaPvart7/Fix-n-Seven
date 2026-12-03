import { z } from 'zod'
import { passwordRules } from '../../auth/schemas/auth.schema'

// Espejo de UpdateCustomerProfileValidator
export const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'El nombre es obligatorio.').max(120, 'El nombre admite hasta 120 caracteres.'),
  phone: z.string().trim().max(30, 'El teléfono admite hasta 30 caracteres.'),
})
export type ProfileSchemaType = z.infer<typeof profileSchema>

// Espejo de ChangeCustomerPasswordValidator (+ confirmar, que solo existe en el navegador)
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Escriba su contraseña actual.'),
  newPassword: passwordRules,
  confirmPassword: z.string().min(1, 'Repita la contraseña nueva.'),
})
  .refine((v) => v.newPassword !== v.currentPassword, { path: ['newPassword'], message: 'La contraseña nueva debe ser distinta a la actual.' })
  .refine((v) => v.confirmPassword === v.newPassword, { path: ['confirmPassword'], message: 'Las contraseñas no coinciden.' })
export type ChangePasswordSchemaType = z.infer<typeof changePasswordSchema>

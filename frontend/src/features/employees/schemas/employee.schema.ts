import { z } from 'zod'
import { passwordRules } from '../../auth/schemas/auth.schema'

const roles = ['Admin', 'Reception', 'Technician'] as const
const fullName = z
  .string()
  .trim()
  .min(1, 'El nombre es obligatorio.')
  .max(120, 'El nombre no puede pasar de 120 caracteres.')

// Espejo de CreateEmployeeValidator
export const createEmployeeSchema = z.object({
  fullName,
  email: z
    .string()
    .trim()
    .min(1, 'El correo es obligatorio.')
    .max(254, 'El correo no puede pasar de 254 caracteres.')
    .pipe(z.email('El correo no es válido.')),
  password: passwordRules,
  role: z.enum(roles, 'El rol debe ser Admin, Reception o Technician.'),
})
export type CreateEmployeeSchemaType = z.infer<typeof createEmployeeSchema>

// Espejo de UpdateEmployeeValidator (el correo y la contraseña no se cambian aqui)
export const updateEmployeeSchema = z.object({
  fullName,
  role: z.enum(roles, 'El rol debe ser Admin, Reception o Technician.'),
})
export type UpdateEmployeeSchemaType = z.infer<typeof updateEmployeeSchema>

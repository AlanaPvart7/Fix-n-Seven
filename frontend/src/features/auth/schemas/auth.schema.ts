import { z } from 'zod'

// Espejos de los validadores de FluentValidation del backend (mismas reglas, mismos mensajes)

const email = z
  .string()
  .trim()
  .min(1, 'El correo es obligatorio.')
  .max(254, 'El correo no puede pasar de 254 caracteres.')
  .pipe(z.email('El correo no es válido.'))

// Espejo de la regla de contrasena de RegisterEnterpriseValidator / CreateEmployeeValidator
export const passwordRules = z
  .string()
  .min(1, 'La contraseña es obligatoria.')
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .regex(/[A-Z]/, 'La contraseña debe tener al menos una mayúscula.')
  .regex(/[0-9]/, 'La contraseña debe tener al menos un número.')

// LoginValidator
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'La contraseña es obligatoria.'),
})
export type LoginSchemaType = z.infer<typeof loginSchema>

// RegisterEnterpriseValidator
export const registerEnterpriseSchema = z.object({
  enterpriseName: z.string().trim().min(1, 'El nombre de la empresa es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  enterpriseTypeId: z.string().min(1, 'Elija el tipo de empresa.'),
  planId: z.string().min(1, 'Elija un plan.'),
  adminFullName: z.string().trim().min(1, 'El nombre del administrador es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  adminEmail: email,
  password: passwordRules,
})
export type RegisterEnterpriseSchemaType = z.infer<typeof registerEnterpriseSchema>

// RegisterCustomerValidator (comprador)
export const registerCustomerSchema = z.object({
  fullName: z.string().trim().min(1, 'El nombre es obligatorio.').max(120, 'Máximo 120 caracteres.'),
  email,
  phone: z.string().trim().max(30, 'Máximo 30 caracteres.'),
  password: passwordRules,
})
export type RegisterCustomerSchemaType = z.infer<typeof registerCustomerSchema>

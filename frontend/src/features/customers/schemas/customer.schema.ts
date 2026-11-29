import { z } from 'zod'

// Espejo de CreateCustomerValidator / UpdateCustomerValidator (.NET)
export const customerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'El nombre del cliente es obligatorio.')
    .max(120, 'El nombre no puede pasar de 120 caracteres.'),
  phone: z
    .string()
    .trim()
    .min(1, 'El teléfono es obligatorio.')
    .max(20, 'El teléfono no puede pasar de 20 caracteres.'),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || z.email().safeParse(v).success, 'El correo no es válido.'),
})

export type CustomerSchemaType = z.infer<typeof customerSchema>

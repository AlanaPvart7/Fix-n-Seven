import { z } from 'zod'

const dinero = /^\d+(\.\d{1,2})?$/

// Espejo de CreateOrderValidator
export const createOrderSchema = z.object({
  equipmentId: z.string().min(1, 'Elija el equipo.'),
  technicianId: z.string(),   // '' = se asigna despues
  reportedIssue: z
    .string()
    .trim()
    .min(1, 'Describa el problema que reporta el cliente.')
    .max(1000, 'El problema no puede pasar de 1000 caracteres.'),
  receivedCondition: z.string().trim().max(1000, 'No puede pasar de 1000 caracteres.'),
})
export type CreateOrderSchemaType = z.infer<typeof createOrderSchema>

// Espejo de AssignTechnicianValidator
export const assignTechnicianSchema = z.object({
  technicianId: z.string().min(1, 'Elija el técnico.'),
})
export type AssignTechnicianSchemaType = z.infer<typeof assignTechnicianSchema>

// Espejo de AddServiceItemValidator (los numeros llegan como texto desde el input)
export const serviceItemSchema = z.object({
  kind: z.enum(['Trabajo', 'Repuesto'], 'El tipo debe ser Trabajo o Repuesto.'),
  description: z
    .string()
    .trim()
    .min(1, 'La descripción es obligatoria.')
    .max(300, 'La descripción no puede pasar de 300 caracteres.'),
  quantity: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, 'La cantidad debe ser mayor que 0.'),
  unitPrice: z
    .string()
    .trim()
    .refine((v) => dinero.test(v), 'El precio no puede ser negativo y admite como máximo 2 decimales.'),
})
export type ServiceItemSchemaType = z.infer<typeof serviceItemSchema>

// Espejo de CloseOrderValidator
export const closeOrderSchema = z.object({
  workDone: z
    .string()
    .trim()
    .min(1, 'Describa el trabajo realizado para cerrar la orden.')
    .max(2000, 'No puede pasar de 2000 caracteres.'),
  notes: z.string().trim().max(2000, 'No puede pasar de 2000 caracteres.'),
})
export type CloseOrderSchemaType = z.infer<typeof closeOrderSchema>

// Espejo de CreatePaymentValidator + la regla del servicio: no pasar del saldo pendiente
export const createPaymentSchema = (balance: number) =>
  z.object({
    amount: z
      .string()
      .trim()
      .refine((v) => dinero.test(v) && Number(v) > 0, 'El monto debe ser mayor que 0 y con máximo 2 decimales.')
      .refine((v) => Number(v) <= balance, `El monto no puede pasar del saldo pendiente (L ${balance.toFixed(2)}).`),
    method: z.enum(['Efectivo', 'Tarjeta', 'Transferencia'], 'El método debe ser Efectivo, Tarjeta o Transferencia.'),
    reference: z.string().trim().max(60, 'La referencia no puede pasar de 60 caracteres.'),
  })
export type PaymentSchemaType = z.infer<ReturnType<typeof createPaymentSchema>>

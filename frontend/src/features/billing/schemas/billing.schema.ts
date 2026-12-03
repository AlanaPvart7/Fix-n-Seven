import { z } from 'zod'
import { hoyHonduras } from '../../../shared/utils/format'

// Algoritmo de Luhn: el mismo control que usan los bancos para detectar un numero mal escrito
export function luhnValido(digitos: string): boolean {
  let suma = 0
  let doble = false
  for (let i = digitos.length - 1; i >= 0; i--) {
    let n = Number(digitos[i])
    if (doble) { n *= 2; if (n > 9) n -= 9 }
    suma += n
    doble = !doble
  }
  return suma % 10 === 0
}

export function marcaTarjeta(digitos: string): 'Visa' | 'Mastercard' | 'American Express' | 'Otra' {
  if (/^4/.test(digitos)) return 'Visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digitos)) return 'Mastercard'
  if (/^3[47]/.test(digitos)) return 'American Express'
  return 'Otra'
}

export const soloDigitos = (v: string) => v.replace(/\D/g, '')

// "08/28" -> { mes: 8, anio: 2028 }
export function leerVencimiento(v: string): { mes: number; anio: number } | null {
  const m = /^(\d{2})\/(\d{2})$/.exec(v.trim())
  if (!m) return null
  const mes = Number(m[1])
  if (mes < 1 || mes > 12) return null
  return { mes, anio: 2000 + Number(m[2]) }
}

function vencida(mes: number, anio: number): boolean {
  const [y, mm] = hoyHonduras().split('-').map(Number)
  return anio < y || (anio === y && mes < mm)
}

// Espejo de UpdatePaymentMethodValidator. El numero completo y el CVC SOLO se validan aqui:
// al backend se envian la marca y los ultimos 4 digitos (las normas PCI DSS prohiben guardar el CVC).
export const paymentMethodSchema = z.object({
  method: z.enum(['Tarjeta', 'Transferencia']),
  cardHolder: z.string().trim().max(120, 'El nombre admite hasta 120 caracteres.'),
  cardNumber: z.string(),
  expiry: z.string(),
  cvc: z.string(),
}).superRefine((v, ctx) => {
  if (v.method !== 'Tarjeta') return
  if (!v.cardHolder) ctx.addIssue({ code: 'custom', path: ['cardHolder'], message: 'Escriba el nombre que aparece en la tarjeta.' })
  const digitos = soloDigitos(v.cardNumber)
  if (digitos.length < 13 || digitos.length > 19) {
    ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'El número de tarjeta tiene de 13 a 19 dígitos.' })
  } else if (!luhnValido(digitos)) {
    ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'Ese número de tarjeta no es válido. Revise que esté bien escrito.' })
  }
  // CVC: 4 digitos en American Express, 3 en las demas. Solo se valida; NUNCA se envia ni se guarda
  const largoCvc = marcaTarjeta(digitos) === 'American Express' ? 4 : 3
  if (!new RegExp(`^\\d{${largoCvc}}$`).test(v.cvc)) {
    ctx.addIssue({ code: 'custom', path: ['cvc'], message: `El CVC son los ${largoCvc} dígitos de atrás de la tarjeta.` })
  }
  const exp = leerVencimiento(v.expiry)
  if (!exp) ctx.addIssue({ code: 'custom', path: ['expiry'], message: 'Escriba el vencimiento como MM/AA, ej. 08/28.' })
  else if (vencida(exp.mes, exp.anio)) ctx.addIssue({ code: 'custom', path: ['expiry'], message: 'La tarjeta ya está vencida.' })
})
export type PaymentMethodSchemaType = z.infer<typeof paymentMethodSchema>

// Espejo de PaySubscriptionValidator (la referencia es obligatoria si paga por transferencia)
export const transferReferenceSchema = z.object({
  reference: z.string().trim().min(1, 'Escriba el número de la transferencia.').max(60, 'La referencia admite hasta 60 caracteres.'),
})
export type TransferReferenceSchemaType = z.infer<typeof transferReferenceSchema>

import { z } from 'zod'

// Espejo de UpdateCertificateSettingsValidator: vigencia 1-365 y los 4 niveles cubriendo 0-100
// sin huecos ni traslapes, en orden Reprobado < Regular < Bueno < Excelente.
const entero = (msg: string) => z.string().trim().refine((v) => /^\d+$/.test(v), msg)

export const ORDEN_NIVELES = ['Reprobado', 'Regular', 'Bueno', 'Excelente'] as const

export const certificateSettingsSchema = z.object({
  validityDays: entero('La vigencia debe ser un número entero.')
    .refine((v) => Number(v) >= 1 && Number(v) <= 365, 'La vigencia debe ser de 1 a 365 días.'),
  // El formulario edita solo el puntaje MINIMO de Regular, Bueno y Excelente; lo demas se deduce
  regularMin: entero('Escriba un número entero.'),
  buenoMin: entero('Escriba un número entero.'),
  excelenteMin: entero('Escriba un número entero.'),
}).superRefine((d, ctx) => {
  const r = Number(d.regularMin), b = Number(d.buenoMin), e = Number(d.excelenteMin)
  if (!(r >= 1)) ctx.addIssue({ code: 'custom', path: ['regularMin'], message: 'Regular debe empezar en 1 o más (Reprobado necesita al menos el 0).' })
  else if (!(b > r)) ctx.addIssue({ code: 'custom', path: ['buenoMin'], message: `Bueno debe empezar después de Regular (más de ${r}).` })
  else if (!(e > b)) ctx.addIssue({ code: 'custom', path: ['excelenteMin'], message: `Excelente debe empezar después de Bueno (más de ${b}).` })
  else if (!(e <= 100)) ctx.addIssue({ code: 'custom', path: ['excelenteMin'], message: 'Excelente debe empezar en 100 o menos.' })
})

export type CertificateSettingsSchemaType = z.infer<typeof certificateSettingsSchema>

// Arma la escala completa a partir de los minimos: cada nivel termina donde empieza el siguiente - 1
export const construirEscala = (d: { regularMin: string; buenoMin: string; excelenteMin: string }) => {
  const r = Number(d.regularMin), b = Number(d.buenoMin), e = Number(d.excelenteMin)
  return [
    { grade: 'Reprobado' as const, minScore: 0, maxScore: r - 1 },
    { grade: 'Regular' as const, minScore: r, maxScore: b - 1 },
    { grade: 'Bueno' as const, minScore: b, maxScore: e - 1 },
    { grade: 'Excelente' as const, minScore: e, maxScore: 100 },
  ]
}

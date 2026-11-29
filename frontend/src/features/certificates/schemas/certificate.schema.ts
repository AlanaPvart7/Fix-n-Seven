import { z } from 'zod'

// Espejo de RevokeCertificateValidator (Cascade Stop: un solo mensaje a la vez)
export const revokeCertificateSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'Explique por qué se revoca el certificado.')
    .min(5, 'El motivo debe tener al menos 5 caracteres.')
    .max(500, 'El motivo no puede pasar de 500 caracteres.'),
})

export type RevokeCertificateSchemaType = z.infer<typeof revokeCertificateSchema>

export interface GradeRange {
  grade: 'Excelente' | 'Bueno' | 'Regular' | 'Reprobado'
  minScore: number
  maxScore: number
}

// Espejo de IssueCertificateValidator + la regla de CertificateService:
// el puntaje tiene que caer en el rango del nivel segun la escala de la empresa
export const createIssueCertificateSchema = (scale: GradeRange[]) =>
  z.object({
    grade: z.enum(['Excelente', 'Bueno', 'Regular', 'Reprobado'], 'El nivel debe ser Excelente, Bueno, Regular o Reprobado.'),
    score: z
      .string()
      .trim()
      .refine((v) => /^\d+$/.test(v) && Number(v) <= 100, 'El puntaje va de 0 a 100.'),
    observations: z.string().trim().max(2000, 'No puede pasar de 2000 caracteres.'),
    publicSummary: z.string().trim().max(500, 'No puede pasar de 500 caracteres.'),
  }).superRefine((d, ctx) => {
    const nivel = scale.find((g) => g.grade === d.grade)
    const score = Number(d.score)
    if (nivel && /^\d+$/.test(d.score) && (score < nivel.minScore || score > nivel.maxScore)) {
      ctx.addIssue({
        code: 'custom',
        path: ['score'],
        message: `El nivel ${d.grade} exige un puntaje de ${nivel.minScore} a ${nivel.maxScore}.`,
      })
    }
  })

export type IssueCertificateSchemaType = z.infer<ReturnType<typeof createIssueCertificateSchema>>

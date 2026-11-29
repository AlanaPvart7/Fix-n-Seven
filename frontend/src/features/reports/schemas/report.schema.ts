import { z } from 'zod'

// Espejo de CreateReportValidator (Cascade Stop: un mensaje a la vez)
export const createReportSchema = z.object({
  reason: z.enum(['EstadoDistinto', 'NivelIncorrecto', 'DatosErroneos', 'PosibleFalsificacion', 'Otro'], 'Elija el motivo del reporte.'),
  description: z
    .string()
    .trim()
    .min(1, 'Describa qué está mal en el certificado.')
    .min(20, 'La descripción debe tener al menos 20 caracteres.')
    .max(2000, 'La descripción no puede pasar de 2000 caracteres.'),
  reporterName: z.string().trim().min(1, 'Su nombre es obligatorio.').max(120, 'El nombre no puede pasar de 120 caracteres.'),
  reporterEmail: z
    .string()
    .trim()
    .min(1, 'Su correo es obligatorio para avisarle el resultado.')
    .max(254, 'El correo no puede pasar de 254 caracteres.')
    .pipe(z.email('El correo no es válido.')),
  reporterPhone: z.string().trim().max(30, 'El teléfono no puede pasar de 30 caracteres.'),
})
export type CreateReportSchemaType = z.infer<typeof createReportSchema>

// Espejo de ResolveReportValidator
export const resolveReportSchema = z.object({
  decision: z.enum(['Aceptado', 'Rechazado'], 'La decisión debe ser Aceptado o Rechazado.'),
  resolution: z
    .string()
    .trim()
    .min(1, 'Explique la decisión.')
    .min(10, 'La explicación debe tener al menos 10 caracteres.')
    .max(2000, 'La explicación no puede pasar de 2000 caracteres.'),
  revokeCertificate: z.boolean(),
}).refine((d) => !(d.decision === 'Rechazado' && d.revokeCertificate), {
  message: 'Si rechaza el reporte, no puede revocar el certificado.',
  path: ['revokeCertificate'],
})
export type ResolveReportSchemaType = z.infer<typeof resolveReportSchema>

// Mismas reglas que FileInspector (.NET): extension permitida y tamano maximo.
// El backend ademas revisa los primeros bytes (el tipo REAL), aqui solo se avisa antes de subir.
const MB = 1024 * 1024
const permitidos: Record<string, number> = {
  '.jpg': 10 * MB, '.jpeg': 10 * MB, '.png': 10 * MB, '.webp': 10 * MB, '.heic': 10 * MB,
  '.pdf': 10 * MB, '.docx': 10 * MB, '.xlsx': 10 * MB, '.txt': 10 * MB,
  '.mp4': 50 * MB, '.mov': 50 * MB,
}
export const MAX_FILES_PER_REPORT = 5
export const ACCEPT_ATTR = Object.keys(permitidos).join(',')

export function validarArchivo(file: File): string | null {
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : ''
  const max = permitidos[ext]
  if (!max) return `${file.name}: tipo no permitido. Se aceptan JPG, PNG, WEBP, HEIC, PDF, MP4, MOV, DOCX, XLSX y TXT.`
  if (file.size === 0) return `${file.name}: el archivo está vacío.`
  if (file.size > max) return `${file.name}: pasa del máximo de ${max / MB} MB.`
  return null
}

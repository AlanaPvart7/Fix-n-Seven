import { z } from 'zod'
import { hoyHonduras } from '../../../shared/utils/format'

// Espejo de LinkDeviceValidator
export const linkDeviceSchema = z.object({
  verificationCode: z.string().trim().min(1, 'Escriba el código de verificación del QR.').max(20, 'Máximo 20 caracteres.'),
  code: z.string().trim().min(1, 'Escriba el código privado del dueño o el código de transferencia.').max(20, 'Máximo 20 caracteres.'),
})
export type LinkDeviceSchemaType = z.infer<typeof linkDeviceSchema>

// Espejo de UpdateCustomerDeviceValidator
export const updateDeviceSchema = z.object({
  alias: z.string().trim().max(60, 'El alias no puede pasar de 60 caracteres.'),
  purchaseDate: z.string().refine((v) => v === '' || v <= hoyHonduras(), 'La fecha de compra no puede ser futura.'),
  accessories: z.string().trim().max(300, 'Máximo 300 caracteres.'),
  publicDescription: z.string().trim().max(500, 'La descripción pública admite hasta 500 caracteres.'),
  privateNotes: z.string().trim().max(2000, 'Máximo 2000 caracteres.'),
  showInPublicView: z.boolean(),
})
export type UpdateDeviceSchemaType = z.infer<typeof updateDeviceSchema>

// Mismas reglas del backend: fotos (JPG, PNG, WEBP, HEIC) o PDF, hasta 10 MB; los PDF nunca son publicos
const MB = 1024 * 1024
export const DEVICE_FILE_ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.pdf'
export const MAX_FILES_PER_DEVICE = 10
export function validarArchivoEquipo(file: File, isPublic: boolean): string | null {
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : ''
  if (!DEVICE_FILE_ACCEPT.split(',').includes(ext)) return 'Solo se aceptan fotos (JPG, PNG, WEBP, HEIC) o PDF.'
  if (file.size === 0) return 'El archivo está vacío.'
  if (file.size > 10 * MB) return 'El archivo pasa de 10 MB.'
  if (isPublic && ext === '.pdf') return 'Solo las fotos pueden ser públicas; los PDF son siempre privados.'
  return null
}

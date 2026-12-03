import { formatearFecha } from '../../../shared/utils/format'
import type { PublicCertificateResponseDto } from '../../certificates/types/certificate.types'

// El estado del certificado en palabras del dueño, con color y un icono
export function estadoCertificado(c: PublicCertificateResponseDto | null) {
  if (!c) return { icono: '—', corto: 'Sin certificado', texto: 'Este equipo no tiene certificado.', tono: 'text-gray-500', fondo: 'bg-gray-500/10', borde: 'border-gray-300' }
  if (c.status === 'Vigente') return { icono: '✓', corto: 'Certificado vigente', texto: `Válido hasta el ${formatearFecha(c.expiresAt)}.`, tono: 'text-green-700 dark:text-green-400', fondo: 'bg-green-500/10', borde: 'border-green-500' }
  if (c.status === 'Vencido') return { icono: '⏰', corto: 'Certificado vencido', texto: 'Llévelo a revisar a un taller para renovarlo.', tono: 'text-yellow-700 dark:text-yellow-400', fondo: 'bg-yellow-500/10', borde: 'border-yellow-500' }
  return { icono: '✕', corto: 'Certificado anulado', texto: 'El taller lo anuló. Consulte con el taller.', tono: 'text-red-700 dark:text-red-400', fondo: 'bg-red-500/10', borde: 'border-red-500' }
}

// Icono segun el tipo de equipo (texto libre del taller)
export function iconoEquipo(tipo: string): string {
  const t = tipo.toLowerCase()
  if (/(tel|cel|phone|móvil|movil)/.test(t)) return '📱'
  if (/(laptop|port[aá]til|notebook|computadora|pc)/.test(t)) return '💻'
  if (/(tablet|ipad)/.test(t)) return '📲'
  if (/(consola|play|xbox|nintendo)/.test(t)) return '🎮'
  if (/(tv|televisor|monitor|pantalla)/.test(t)) return '🖥️'
  if (/(reloj|watch)/.test(t)) return '⌚'
  if (/(audio|parlante|bocina|aud[ií]fono)/.test(t)) return '🎧'
  return '🔧'
}

import { formatearFecha } from '../../../../shared/utils/format'
import { cardClass, linkButtonSecondaryClass } from '../../../../shared/utils/styles'
import { CertificateStatusBadge, GradeBadge } from '../../../certificates/components/CertificateStatusBadge'
import type { OrderDetailResponseDto } from '../../types/order.types'
import { sectionTitle } from './sectionStyles'

const borde = { Vigente: 'border-green-500', Revocado: 'border-red-500', Vencido: 'border-yellow-500' } as const

// HU-14: certificado que origino esta orden (o cuando se puede emitir)
export function OrderCertificateCard({ order: o, canIssue }: { order: OrderDetailResponseDto; canIssue: boolean }) {
  const cert = o.certificate
  const cerrada = o.status === 'Cerrada'
  return (
    <section className={`${cardClass} p-5 ${cert ? `border-l-4 ${borde[cert.status]}` : ''}`}>
      <h2 className={`${sectionTitle} mb-4`}>Certificado</h2>
      {!cert ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {cerrada
            ? canIssue ? 'Ya puede emitir el certificado de estado de este equipo.' : 'El técnico todavía no emite el certificado.'
            : 'Se emite cuando la orden esté cerrada.'}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <GradeBadge grade={cert.grade} score={cert.score} />
            <CertificateStatusBadge status={cert.status} />
          </div>
          <p className="font-mono text-sm text-gray-800 dark:text-gray-100">{cert.verificationCode}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Emitido {formatearFecha(cert.issuedAt)} · vence {formatearFecha(cert.expiresAt)}
          </p>
          <a href={`/verificar/${cert.verificationCode}`} target="_blank" rel="noreferrer" className={linkButtonSecondaryClass}>
            Ver página del QR ↗
          </a>
        </div>
      )}
    </section>
  )
}

import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { linkButtonSecondaryClass } from '../../../shared/utils/styles'
import type { CertificateResponseDto } from '../types/certificate.types'
import { GradeBadge } from './CertificateStatusBadge'

// Se muestra UNA sola vez despues de emitir: el codigo privado del dueno no se vuelve a ver
export function OwnerCodeNotice({ certificate, onClose }: { certificate: CertificateResponseDto; onClose: () => void }) {
  const [copiado, setCopiado] = useState(false)
  const copiar = async () => {
    if (!certificate.ownerCode) return
    try {
      await navigator.clipboard.writeText(certificate.ownerCode)
      setCopiado(true)
    } catch { /* el navegador no dejo copiar: el codigo sigue en pantalla */ }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <GradeBadge grade={certificate.grade} score={certificate.score} />
        <span className="font-mono text-sm text-gray-500 dark:text-gray-400">{certificate.verificationCode}</span>
      </div>

      {certificate.warnings?.map((w) => (
        <p key={w} className="rounded-lg bg-yellow-500/15 px-3 py-2 text-sm font-medium text-yellow-700 dark:text-yellow-400">⚠ {w}</p>
      ))}

      {certificate.ownerCode && (
        <div className="rounded-xl border-2 border-dashed border-violet-500/60 bg-violet-500/10 p-4 text-center">
          <p className="text-xs font-semibold uppercase text-violet-700 dark:text-violet-400">Código privado del dueño</p>
          <p className="my-2 font-mono text-2xl font-bold tracking-wider text-gray-800 dark:text-gray-100">{certificate.ownerCode}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Entréguelo al dueño del equipo: con él vincula el equipo a su cuenta. <strong>No se volverá a mostrar.</strong>
          </p>
          <Button type="button" variant="secondary" className="mt-3" onClick={copiar}>{copiado ? '¡Copiado!' : 'Copiar código'}</Button>
        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <a href={`/verificar/${certificate.verificationCode}`} target="_blank" rel="noreferrer" className={linkButtonSecondaryClass}>
          Ver página del QR ↗
        </a>
        <Button variant="accent" onClick={onClose}>Listo, ya lo anoté</Button>
      </div>
    </div>
  )
}

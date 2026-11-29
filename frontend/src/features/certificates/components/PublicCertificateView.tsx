import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { formatearFecha } from '../../../shared/utils/format'
import { getPublicCertificateAsync, publicFileUrl } from '../api/certificatesApi'
import type { PublicCertificateResponseDto } from '../types/certificate.types'
import { CertificateStatusBadge, GradeBadge } from './CertificateStatusBadge'

// HU-16: lo que ve quien escanea el QR. Sin cuenta y sin datos personales del dueno.
export function PublicCertificateView() {
  const { code = '' } = useParams()
  const [result, setResult] = useState<{ code: string; cert?: PublicCertificateResponseDto; error?: string } | null>(null)

  useEffect(() => {
    let active = true
    getPublicCertificateAsync(code)
      .then((cert) => { if (active) setResult({ code, cert }) })
      .catch((e) => { if (active) setResult({ code, error: extraerMensajeErrorBackend(e) }) })
    return () => { active = false }
  }, [code])

  if (result?.code !== code) return <LoadingState text="Verificando certificado..." />
  const { cert, error } = result
  if (error || !cert) {
    return <ErrorState message={error?.includes('No se encontró') ? `No existe un certificado con el código ${code}.` : (error ?? '')} />
  }

  const valido = cert.status === 'Vigente'
  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-6 ${valido ? 'border-emerald-500/40 bg-emerald-950/30' : 'border-red-500/40 bg-red-950/30'}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Certificado {cert.verificationCode}</p>
            <h1 className="mt-1 text-2xl font-bold text-white">{cert.brand} {cert.model}</h1>
            <p className="text-sm text-slate-400">{cert.equipmentType} · Identificador {cert.maskedIdentifier}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <CertificateStatusBadge status={cert.status} />
            <GradeBadge grade={cert.grade} score={cert.score} />
          </div>
        </div>
        {!valido && (
          <p className="mt-4 rounded-lg bg-red-900/40 p-3 text-sm font-semibold text-red-200">
            {cert.status === 'Revocado'
              ? `CERTIFICADO NO VÁLIDO: fue revocado el ${formatearFecha(cert.revokedAt)}.`
              : `CERTIFICADO NO VÁLIDO: venció el ${formatearFecha(cert.expiresAt)}.`}
          </p>
        )}
      </div>

      <dl className="grid gap-4 rounded-xl border border-slate-800 bg-slate-800/40 p-5 sm:grid-cols-2">
        <div><dt className="text-xs text-slate-500">Inspeccionado por</dt><dd className="text-white">{cert.workshopName}</dd></div>
        <div><dt className="text-xs text-slate-500">Técnico</dt><dd className="text-white">{cert.technicianName}</dd></div>
        <div><dt className="text-xs text-slate-500">Emitido</dt><dd className="text-white">{formatearFecha(cert.issuedAt)}</dd></div>
        <div><dt className="text-xs text-slate-500">Vence</dt><dd className="text-white">{formatearFecha(cert.expiresAt)}</dd></div>
        {cert.publicSummary && (
          <div className="sm:col-span-2"><dt className="text-xs text-slate-500">Resumen para compradores</dt><dd className="text-white">{cert.publicSummary}</dd></div>
        )}
      </dl>

      {cert.ownerInfo && (
        <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-5">
          <h2 className="mb-3 font-semibold text-white">Información que compartió el dueño</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {cert.ownerInfo.purchaseDate && <div><dt className="text-slate-500">Fecha de compra</dt><dd className="text-white">{formatearFecha(cert.ownerInfo.purchaseDate)}</dd></div>}
            {cert.ownerInfo.accessories && <div><dt className="text-slate-500">Accesorios</dt><dd className="text-white">{cert.ownerInfo.accessories}</dd></div>}
            {cert.ownerInfo.description && <div className="sm:col-span-2"><dt className="text-slate-500">Descripción</dt><dd className="text-white">{cert.ownerInfo.description}</dd></div>}
          </dl>
          {cert.ownerInfo.photoUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {cert.ownerInfo.photoUrls.map((url) => (
                <img key={url} src={publicFileUrl(url)} alt="Foto del equipo" className="aspect-square w-full rounded-lg border border-slate-700 object-cover" />
              ))}
            </div>
          )}
        </div>
      )}

      <p className="text-xs leading-relaxed text-slate-500">{cert.disclaimer}</p>

    </div>
  )
}

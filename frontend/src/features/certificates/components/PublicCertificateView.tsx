import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { formatearFecha } from '../../../shared/utils/format'
import { getPublicCertificateAsync, publicFileUrl } from '../api/certificatesApi'
import type { PublicCertificateResponseDto } from '../types/certificate.types'
import { CertificateStatusBadge, GradeBadge } from './CertificateStatusBadge'
import { ShareCertificate } from './ShareCertificate'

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
  const card = 'rounded-xl bg-white p-5 shadow-xs dark:bg-gray-800'
  const dt = 'text-xs font-semibold uppercase text-gray-400 dark:text-gray-500'
  const dd = 'mt-1 font-medium text-gray-800 dark:text-gray-100'
  return (
    <div className="space-y-6">
      <div className={`${card} border-l-4 ${valido ? 'border-green-500' : 'border-red-500'}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className={dt}>Certificado {cert.verificationCode}</p>
            <h1 className="mt-1 text-2xl font-bold text-gray-800 dark:text-gray-100">{cert.brand} {cert.model}</h1>
            <p className="text-sm">{cert.equipmentType} · Identificador {cert.maskedIdentifier}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <CertificateStatusBadge status={cert.status} />
            <GradeBadge grade={cert.grade} score={cert.score} />
          </div>
        </div>
        {!valido && (
          <p className="mt-4 rounded-lg bg-red-500 px-3 py-2 text-sm font-semibold text-white">
            {cert.status === 'Revocado'
              ? `CERTIFICADO NO VÁLIDO: fue revocado el ${formatearFecha(cert.revokedAt)}.`
              : `CERTIFICADO NO VÁLIDO: venció el ${formatearFecha(cert.expiresAt)}.`}
          </p>
        )}
      </div>

      <dl className={`${card} grid gap-4 sm:grid-cols-2`}>
        <div><dt className={dt}>Inspeccionado por</dt><dd className={dd}>
          {cert.workshopId
            ? <Link to={`/talleres/${cert.workshopId}`} className="text-violet-600 hover:text-violet-700 dark:text-violet-400">{cert.workshopName} →</Link>
            : cert.workshopName}
        </dd></div>
        <div><dt className={dt}>Técnico</dt><dd className={dd}>{cert.technicianName}</dd></div>
        <div><dt className={dt}>Emitido</dt><dd className={dd}>{formatearFecha(cert.issuedAt)}</dd></div>
        <div><dt className={dt}>Vence</dt><dd className={dd}>{formatearFecha(cert.expiresAt)}</dd></div>
        {cert.publicSummary && (
          <div className="sm:col-span-2"><dt className={dt}>Resumen para compradores</dt><dd className={dd}>{cert.publicSummary}</dd></div>
        )}
      </dl>

      {cert.ownerInfo && (
        <div className={card}>
          <h2 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">Información que compartió el dueño</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {cert.ownerInfo.purchaseDate && <div><dt className={dt}>Fecha de compra</dt><dd className={dd}>{formatearFecha(cert.ownerInfo.purchaseDate)}</dd></div>}
            {cert.ownerInfo.accessories && <div><dt className={dt}>Accesorios</dt><dd className={dd}>{cert.ownerInfo.accessories}</dd></div>}
            {cert.ownerInfo.description && <div className="sm:col-span-2"><dt className={dt}>Descripción</dt><dd className={dd}>{cert.ownerInfo.description}</dd></div>}
          </dl>
          {cert.ownerInfo.photoUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {cert.ownerInfo.photoUrls.map((url) => (
                <img key={url} src={publicFileUrl(url)} alt="Foto del equipo" className="aspect-square w-full rounded-lg object-cover" />
              ))}
            </div>
          )}
        </div>
      )}

      <div className={card}>
        <ShareCertificate code={cert.verificationCode} title={`${cert.brand} ${cert.model}`} />
      </div>

      <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
        <p className="text-sm text-gray-600 dark:text-gray-400">¿El equipo no coincide con lo que dice este certificado?</p>
        <Link to={`/verificar/${cert.verificationCode}/reportar`}
          className="btn border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300">
          Reportar un problema
        </Link>
      </div>

      <p className="text-xs leading-relaxed text-gray-400 dark:text-gray-500">{cert.disclaimer}</p>
    </div>
  )
}

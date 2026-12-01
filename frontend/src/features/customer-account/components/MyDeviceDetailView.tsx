import { useState } from 'react'
import { InfoTip } from '../../../shared/components/InfoTip'
import { GLOSARIO } from '../../../shared/utils/glossary'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha, formatearFechaHora, hoyHonduras } from '../../../shared/utils/format'
import { cardClass, inputClass, linkButtonSecondaryClass, textLinkClass } from '../../../shared/utils/styles'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { ShareCertificate } from '../../certificates/components/ShareCertificate'
import { OwnerFileThumb } from './OwnerFileThumb'
import {
  createTransferCodeAsync, deleteDeviceFileAsync, getMyDeviceAsync, updateMyDeviceAsync, uploadDeviceFileAsync,
} from '../api/myDevicesApi'
import {
  DEVICE_FILE_ACCEPT, MAX_FILES_PER_DEVICE, updateDeviceSchema, validarArchivoEquipo, type UpdateDeviceSchemaType,
} from '../schemas/device.schema'
import type { CustomerDeviceResponseDto, TransferCodeResponseDto } from '../types/device.types'

export function MyDeviceDetailView() {
  const { id = '' } = useParams()
  const equipo = useFetch(`mi-equipo|${id}`, () => getMyDeviceAsync(id))
  const [aviso, setAviso] = useState<string | null>(null)
  const [avisos, setAvisos] = useState<string[]>([])

  if (equipo.loading && !equipo.data) return <LoadingState text="Cargando equipo..." />
  if (equipo.error) return <ErrorState message={equipo.error} onRetry={equipo.reload} />
  if (!equipo.data) return null
  const d = equipo.data
  const c = d.certificate

  return (
    <div className="space-y-6">
      <div>
        <Link to="/mi-cuenta" className={`text-sm ${textLinkClass}`}>← Mis equipos</Link>
        <h1 className="mt-2 text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">{d.alias ?? `${d.brand} ${d.model}`}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{d.equipmentType} · {d.brand} {d.model}</p>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {[...(c ? [['#certificado', '📜 Certificado y compartir']] : []), ['#info', '① Información'], ['#fotos', '② Fotos y factura'], ['#vender', '③ Venderlo']].map(([href, t]) => (
            <a key={href} href={href} className="rounded-full bg-white px-3 py-1 font-medium text-gray-700 shadow-xs hover:text-sky-600 dark:bg-gray-800 dark:text-gray-300">{t}</a>
          ))}
        </nav>
      </div>

      {aviso && <SuccessBanner message={aviso} onClose={() => setAviso(null)} />}
      {avisos.map((w) => (
        <p key={w} className="rounded-lg bg-yellow-500/15 px-3 py-2 text-sm font-medium text-yellow-700 dark:text-yellow-400">⚠ {w}</p>
      ))}

      {c && (
        <section id="certificado" className={`${cardClass} scroll-mt-20 border-l-4 p-5 ${c.status === 'Vigente' ? 'border-green-500' : c.status === 'Vencido' ? 'border-yellow-500' : 'border-red-500'}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-gray-400">Mi certificado · {c.verificationCode}</p>
              <div className="mt-2 flex flex-wrap gap-2"><CertificateStatusBadge status={c.status} /><GradeBadge grade={c.grade} score={c.score} /></div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Inspeccionado por {c.workshopName} · técnico {c.technicianName} · {c.status === 'Vigente' ? `válido hasta el ${formatearFecha(c.expiresAt)}` : `venció el ${formatearFecha(c.expiresAt)}`}
              </p>
              {c.publicSummary && <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">“{c.publicSummary}”</p>}
            </div>
            <Link to={`/verificar/${c.verificationCode}`} className={linkButtonSecondaryClass}>Ver certificado completo →</Link>
          </div>
          <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-700/60">
            <ShareCertificate code={c.verificationCode} title={`${d.brand} ${d.model}`} />
          </div>
        </section>
      )}

      <DeviceInfoForm key={[d.id, d.alias, d.purchaseDate, d.accessories, d.publicDescription, d.privateNotes, d.showInPublicView].join('|')} device={d}
        onSaved={(r) => { setAviso('Se guardó la información.'); setAvisos(r.warnings ?? []); equipo.reload() }} />
      <DeviceFiles device={d} onChanged={(m) => { setAviso(m); equipo.reload() }} />
      <TransferSection deviceId={d.id} />
    </div>
  )
}

function DeviceInfoForm({ device, onSaved }: { device: CustomerDeviceResponseDto; onSaved: (r: CustomerDeviceResponseDto) => void }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, formState: { errors, isValid, isSubmitting, isDirty } } = useForm({
    resolver: zodResolver(updateDeviceSchema),
    mode: 'onChange',
    defaultValues: {
      alias: device.alias ?? '',
      purchaseDate: device.purchaseDate ?? '',
      accessories: device.accessories ?? '',
      publicDescription: device.publicDescription ?? '',
      privateNotes: device.privateNotes ?? '',
      showInPublicView: device.showInPublicView,
    },
  })
  const nulo = (v: string) => (v === '' ? null : v)

  const onSubmit = async (f: UpdateDeviceSchemaType) => {
    try {
      setErrorServidor(null)
      onSaved(await updateMyDeviceAsync(device.id, {
        alias: nulo(f.alias), purchaseDate: nulo(f.purchaseDate), accessories: nulo(f.accessories),
        publicDescription: nulo(f.publicDescription), privateNotes: nulo(f.privateNotes), showInPublicView: f.showInPublicView,
      }))
    } catch (error) {
      Object.entries(extraerErroresPorCampo(error)).forEach(([k, m]) => setError(k as keyof UpdateDeviceSchemaType, { message: m }))
      setErrorServidor(extraerMensajeErrorBackend(error))
    }
  }

  return (
    <form id="info" onSubmit={handleSubmit(onSubmit)} className={`${cardClass} scroll-mt-20 space-y-4 p-5`} noValidate>
      <div>
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">① Información del equipo</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Lo que ayuda a venderlo o a recordar sus datos.</p>
      </div>

      <fieldset className="space-y-4 rounded-xl border border-sky-200 p-4 dark:border-sky-500/30">
        <legend className="px-2 text-sm font-semibold text-sky-700 dark:text-sky-400">🌐 Lo que ven los compradores en la página del QR</legend>
        <label className="flex items-start gap-3 rounded-lg bg-sky-500/10 p-3">
          <input type="checkbox" className="form-checkbox mt-0.5" {...register('showInPublicView')} />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            <strong>Mostrar esta información y las fotos públicas</strong> a quien escanee el QR. Nunca se muestran su nombre ni sus datos de contacto.
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Fecha de compra" htmlFor="purchaseDate" error={errors.purchaseDate?.message} hint="Hoy o cualquier fecha anterior (no puede ser futura).">
            <input id="purchaseDate" type="date" max={hoyHonduras()} className={inputClass(!!errors.purchaseDate)} {...register('purchaseDate')} />
          </FormField>
          <FormField label="Accesorios que incluye" htmlFor="accessories" error={errors.accessories?.message}>
            <input id="accessories" placeholder="Cargador original, caja, funda…" className={inputClass(!!errors.accessories)} {...register('accessories')} />
          </FormField>
        </div>
        <FormField label="Descripción para compradores" htmlFor="publicDescription" error={errors.publicDescription?.message}
          hint="Ej.: “Uso personal, nunca mojado, batería dura todo el día”.">
          <textarea id="publicDescription" rows={2} className={`form-textarea ${inputClass(!!errors.publicDescription)}`} {...register('publicDescription')} />
        </FormField>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-gray-200 p-4 dark:border-gray-700/60">
        <legend className="px-2 text-sm font-semibold text-gray-600 dark:text-gray-400">🔒 Solo para usted</legend>
        <FormField label="Nombre para reconocerlo (opcional)" htmlFor="alias" error={errors.alias?.message}>
          <input id="alias" placeholder="Mi teléfono del trabajo" className={inputClass(!!errors.alias)} {...register('alias')} />
        </FormField>
        <FormField label="Notas privadas" htmlFor="privateNotes" error={errors.privateNotes?.message}>
          <textarea id="privateNotes" rows={2} placeholder="Dónde lo compré, hasta cuándo tiene garantía…" className={`form-textarea ${inputClass(!!errors.privateNotes)}`} {...register('privateNotes')} />
        </FormField>
      </fieldset>
      <ServerErrorBanner message={errorServidor} />
      <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="submit" variant="accent" disabled={!isValid || !isDirty} loading={isSubmitting}>Guardar cambios</Button>
      </div>
    </form>
  )
}

function DeviceFiles({ device, onChanged }: { device: CustomerDeviceResponseDto; onChanged: (mensaje: string) => void }) {
  const [isPublic, setIsPublic] = useState(true)
  const [estado, setEstado] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const [borrando, setBorrando] = useState<string | null>(null)
  const lleno = device.files.length >= MAX_FILES_PER_DEVICE

  const subir = async (file: File | undefined) => {
    if (!file) return
    const problema = validarArchivoEquipo(file, isPublic)
    if (problema) { setEstado({ loading: false, error: problema }); return }
    setEstado({ loading: true, error: null })
    try {
      await uploadDeviceFileAsync(device.id, file, isPublic)
      setEstado({ loading: false, error: null })
      onChanged(`Se subió ${file.name}.`)
    } catch (e) {
      setEstado({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  const borrar = async (fileId: string) => {
    setEstado({ loading: true, error: null })
    try {
      await deleteDeviceFileAsync(device.id, fileId)
      setBorrando(null)
      setEstado({ loading: false, error: null })
      onChanged('Se eliminó el archivo.')
    } catch (e) {
      setEstado({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  return (
    <section id="fotos" className={`${cardClass} scroll-mt-20 p-5`}>
      <h2 className="mb-1 font-semibold text-gray-800 dark:text-gray-100">② Fotos y factura <span className="text-gray-400">{device.files.length}/{MAX_FILES_PER_DEVICE}</span></h2>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        Las <strong>fotos públicas</strong> las ven los compradores en el QR. La factura en PDF y las fotos privadas solo las ve usted. Hasta 10 MB cada una.
      </p>

      {!device.showInPublicView && device.files.some((f) => f.isPublic) && (
        <p className="mb-4 rounded-lg bg-yellow-500/15 px-3 py-2 text-sm text-yellow-700 dark:text-yellow-400">
          Sus fotos públicas todavía <strong>no se ven en el QR</strong>: en ① marque “Mostrar esta información y las fotos públicas” y guarde.
        </p>
      )}
      {device.files.length > 0 && (
        <ul className="mb-4 grid gap-3 sm:grid-cols-2">
          {device.files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 dark:border-gray-700/60">
              <OwnerFileThumb deviceId={device.id} file={f} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{f.fileName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{f.isPublic ? '🌐 Pública' : '🔒 Privada'} · {Math.max(1, Math.round(f.sizeBytes / 1024))} KB</p>
              </div>
              {borrando === f.id ? (
                <span className="flex shrink-0 gap-2 text-xs">
                  <button onClick={() => borrar(f.id)} className="cursor-pointer font-medium text-red-500">Eliminar</button>
                  <button onClick={() => setBorrando(null)} className="cursor-pointer text-gray-500">No</button>
                </span>
              ) : (
                <button onClick={() => setBorrando(f.id)} aria-label={`Eliminar ${f.fileName}`} className="shrink-0 cursor-pointer text-gray-400 hover:text-red-500">✕</button>
              )}
            </li>
          ))}
        </ul>
      )}

      {lleno ? (
        <p className="text-sm text-gray-500">Llegó al máximo de {MAX_FILES_PER_DEVICE} archivos.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <label className={`btn cursor-pointer bg-violet-500 text-white hover:bg-violet-600 ${estado.loading ? 'pointer-events-none opacity-60' : ''}`}>
            {estado.loading ? 'Subiendo…' : '+ Subir archivo'}
            <input type="file" accept={DEVICE_FILE_ACCEPT} className="sr-only" onChange={(e) => { void subir(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <input type="checkbox" className="form-checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Foto pública (se ve en el QR)
          </label>
        </div>
      )}
      {estado.error && <div className="mt-3"><ServerErrorBanner message={estado.error} /></div>}
    </section>
  )
}

function TransferSection({ deviceId }: { deviceId: string }) {
  const [confirmando, setConfirmando] = useState(false)
  const [codigo, setCodigo] = useState<TransferCodeResponseDto | null>(null)
  const [estado, setEstado] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })

  const generar = async () => {
    setEstado({ loading: true, error: null })
    try {
      setCodigo(await createTransferCodeAsync(deviceId))
      setConfirmando(false)
      setEstado({ loading: false, error: null })
    } catch (e) {
      setEstado({ loading: false, error: extraerMensajeErrorBackend(e) })
    }
  }

  return (
    <section id="vender" className={`${cardClass} scroll-mt-20 p-5`}>
      <h2 className="mb-1 font-semibold text-gray-800 dark:text-gray-100">③ ¿Va a vender el equipo?<InfoTip text={GLOSARIO.transferencia} /></h2>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        Cuando ya lo haya vendido, genere un código de un solo uso y déselo al comprador. Él crea su cuenta, pone ese código y el del certificado,
        y el equipo pasa a su nombre (y sale de su cuenta).
      </p>
      {codigo ? (
        <div className="rounded-xl border-2 border-dashed border-violet-500/60 bg-violet-500/10 p-4 text-center">
          <p className="text-xs font-semibold uppercase text-violet-700 dark:text-violet-400">Código de transferencia</p>
          <p className="my-2 font-mono text-2xl font-bold tracking-wider text-gray-800 dark:text-gray-100">{codigo.transferCode}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Vence el {formatearFechaHora(codigo.expiresAt)}. <strong>No se volverá a mostrar.</strong></p>
        </div>
      ) : (
        <Button variant="secondary" onClick={() => setConfirmando(true)}>Generar código de transferencia</Button>
      )}
      <Modal title="Generar código de transferencia" open={confirmando} onClose={() => setConfirmando(false)}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Dele este código solo a la persona que le compra el equipo. Cuando lo use, el equipo pasará a su cuenta y saldrá de la suya.
          </p>
          <ServerErrorBanner message={estado.error} />
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
            <Button variant="secondary" onClick={() => setConfirmando(false)} disabled={estado.loading}>Cancelar</Button>
            <Button variant="accent" onClick={generar} loading={estado.loading}>Generar</Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}

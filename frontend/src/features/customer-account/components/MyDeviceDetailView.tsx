import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { FormField } from '../../../shared/components/FormField'
import { ErrorState, LoadingState, ServerErrorBanner, SuccessBanner } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { extraerErroresPorCampo, extraerMensajeErrorBackend } from '../../../shared/api/errors'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha, formatearFechaHora, hoyHonduras } from '../../../shared/utils/format'
import { cardClass, inputClass, linkButtonSecondaryClass, textLinkClass } from '../../../shared/utils/styles'
import { GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { ShareCertificate } from '../../certificates/components/ShareCertificate'
import { OwnerFileThumb } from './OwnerFileThumb'
import { estadoCertificado, iconoEquipo } from './DeviceStatus'
import {
  createTransferCodeAsync, deleteDeviceFileAsync, getMyDeviceAsync, updateMyDeviceAsync, uploadDeviceFileAsync,
} from '../api/myDevicesApi'
import {
  DEVICE_FILE_ACCEPT, MAX_FILES_PER_DEVICE, updateDeviceSchema, validarArchivoEquipo, type UpdateDeviceSchemaType,
} from '../schemas/device.schema'
import type { CustomerDeviceResponseDto, TransferCodeResponseDto } from '../types/device.types'

type Tab = 'certificado' | 'datos' | 'fotos' | 'vender'

// Detalle de un equipo del dueño, en pestañas: cada una hace UNA cosa.
// La pestaña va en la URL (?tab=fotos) para que el boton Atras y los enlaces funcionen.
// Todas quedan montadas (solo se ocultan) para no perder lo que se escribio sin guardar.
export function MyDeviceDetailView() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const equipo = useFetch(`mi-equipo|${id}`, () => getMyDeviceAsync(id))
  const [aviso, setAviso] = useState<string | null>(null)
  const [avisos, setAvisos] = useState<string[]>([])

  if (equipo.loading && !equipo.data) return <LoadingState text="Cargando equipo..." />
  if (equipo.error) return <ErrorState message={equipo.error} onRetry={equipo.reload} />
  if (!equipo.data) return null
  const d = equipo.data
  const c = d.certificate
  const estado = estadoCertificado(c)

  const tabs: { id: Tab; label: string }[] = [
    ...(c ? [{ id: 'certificado' as const, label: '📜 Certificado' }] : []),
    { id: 'datos', label: '✏️ Datos' },
    { id: 'fotos', label: `📷 Fotos (${d.files.length})` },
    { id: 'vender', label: '🔁 Vender' },
  ]
  const pedida = params.get('tab') as Tab | null
  const tab: Tab = pedida && tabs.some((t) => t.id === pedida) ? pedida : tabs[0].id
  const ir = (t: Tab) => setParams({ tab: t }, { replace: true })

  return (
    <div className="space-y-6">
      <Link to="/mi-cuenta" className={`text-sm ${textLinkClass}`}>← Mis equipos</Link>

      {/* Resumen del equipo */}
      <section className={`${cardClass} flex flex-wrap items-center gap-5 border-l-4 p-5 ${estado.borde}`}>
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-4xl dark:bg-gray-700/50">{iconoEquipo(d.equipmentType)}</span>
        <div className="min-w-48 flex-1">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{d.alias ?? `${d.brand} ${d.model}`}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{d.equipmentType} · {d.brand} {d.model}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${estado.fondo} ${estado.tono}`}>{estado.icono} {estado.corto}</span>
            {c && <GradeBadge grade={c.grade} score={c.score} />}
            <span className="text-xs text-gray-500 dark:text-gray-400">{d.showInPublicView ? '🌐 Sus fotos y descripción se muestran' : '🔒 Sus fotos y descripción están ocultas'}</span>
          </div>
        </div>
        {c && (
          <Link to={`/verificar/${c.verificationCode}`} className={linkButtonSecondaryClass}>👁 Ver como un comprador</Link>
        )}
      </section>

      <SuccessBanner message={aviso} onClose={() => setAviso(null)} />
      {avisos.map((w) => (
        <p key={w} className="rounded-lg bg-yellow-500/15 px-3 py-2 text-sm font-medium text-yellow-700 dark:text-yellow-400">⚠ {w}</p>
      ))}

      {/* Pestañas */}
      <div role="tablist" aria-label="Secciones del equipo" className="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-xs dark:bg-gray-800">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => ir(t.id)}
            className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${tab === t.id ? 'bg-sky-500 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700/50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {c && (
        <section role="tabpanel" hidden={tab !== 'certificado'} className={`${cardClass} p-5`}>
          <Explica titulo="Su certificado" texto="Compártalo con quien le quiera comprar el equipo: con el enlace o el QR puede comprobar que es real." />
          <dl className="mb-5 grid gap-3 text-sm sm:grid-cols-3">
            <Dato t="Revisado por" v={c.workshopName} />
            <Dato t="Técnico" v={c.technicianName} />
            <Dato t={c.status === 'Vigente' ? 'Válido hasta' : 'Venció el'} v={formatearFecha(c.expiresAt)} />
          </dl>
          {c.publicSummary && <p className="mb-5 rounded-lg bg-gray-50 p-3 text-sm italic text-gray-700 dark:bg-gray-900/30 dark:text-gray-300">“{c.publicSummary}”</p>}
          <ShareCertificate code={c.verificationCode} title={`${d.brand} ${d.model}`} />
        </section>
      )}

      <div role="tabpanel" hidden={tab !== 'datos'}>
        <DeviceInfoForm key={[d.id, d.alias, d.purchaseDate, d.accessories, d.publicDescription, d.privateNotes, d.showInPublicView].join('|')} device={d}
          onSaved={(r) => { setAviso('Se guardó la información.'); setAvisos(r.warnings ?? []); equipo.reload() }} />
      </div>
      <div role="tabpanel" hidden={tab !== 'fotos'}>
        <DeviceFiles device={d} onChanged={(m) => { setAviso(m); equipo.reload() }} onGoToData={() => ir('datos')} />
      </div>
      <div role="tabpanel" hidden={tab !== 'vender'}>
        <TransferSection deviceId={d.id} />
      </div>
    </div>
  )
}

function Explica({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{titulo}</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">{texto}</p>
    </div>
  )
}

function Dato({ t, v }: { t: string; v: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/30">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{t}</dt>
      <dd className="font-medium text-gray-800 dark:text-gray-100">{v}</dd>
    </div>
  )
}

function DeviceInfoForm({ device, onSaved }: { device: CustomerDeviceResponseDto; onSaved: (r: CustomerDeviceResponseDto) => void }) {
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const { register, handleSubmit, setError, control, formState: { errors, isValid, isSubmitting, isDirty } } = useForm({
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
  const mostrar = useWatch({ control, name: 'showInPublicView' })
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <section className={`${cardClass} space-y-4 p-5`}>
        <Explica titulo="🔒 Para usted" texto="Nadie más ve esta parte." />
        <FormField label="Nombre para reconocerlo (opcional)" htmlFor="alias" error={errors.alias?.message}>
          <input id="alias" placeholder="Mi teléfono del trabajo" className={inputClass(!!errors.alias)} {...register('alias')} />
        </FormField>
        <FormField label="Notas privadas" htmlFor="privateNotes" error={errors.privateNotes?.message}>
          <textarea id="privateNotes" rows={2} placeholder="Dónde lo compré, hasta cuándo tiene garantía…" className={`form-textarea ${inputClass(!!errors.privateNotes)}`} {...register('privateNotes')} />
        </FormField>
      </section>

      <section className={`${cardClass} space-y-4 p-5`}>
        <Explica titulo="🌐 Para mostrar a compradores" texto="Si lo va a vender, esto ayuda a que confíen. Se ve en la página del certificado (la del QR)." />
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-gray-200 p-4 dark:border-gray-700/60">
          <span>
            <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">{mostrar ? 'Se muestra a los compradores' : 'Oculto: solo usted lo ve'}</span>
            <span className="block text-xs text-gray-500 dark:text-gray-400">Incluye las fotos marcadas para compradores. Nunca se muestran su nombre ni su teléfono.</span>
          </span>
          <span className="relative inline-flex shrink-0">
            <input type="checkbox" className="peer sr-only" {...register('showInPublicView')} />
            <span className="h-6 w-11 rounded-full bg-gray-300 transition peer-checked:bg-green-500 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 dark:bg-gray-600" />
            <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
          </span>
        </label>
        <div className={`space-y-4 transition ${mostrar ? '' : 'opacity-60'}`}>
          <FormField label="Descripción" htmlFor="publicDescription" error={errors.publicDescription?.message}
            hint="Ej.: “Uso personal, nunca mojado, la batería dura todo el día”.">
            <textarea id="publicDescription" rows={3} className={`form-textarea ${inputClass(!!errors.publicDescription)}`} {...register('publicDescription')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Fecha de compra" htmlFor="purchaseDate" error={errors.purchaseDate?.message} hint="Hoy o antes (no puede ser futura).">
              <input id="purchaseDate" type="date" max={hoyHonduras()} className={inputClass(!!errors.purchaseDate)} {...register('purchaseDate')} />
            </FormField>
            <FormField label="Accesorios que incluye" htmlFor="accessories" error={errors.accessories?.message}>
              <input id="accessories" placeholder="Cargador original, caja, funda…" className={inputClass(!!errors.accessories)} {...register('accessories')} />
            </FormField>
          </div>
        </div>
      </section>

      <ServerErrorBanner message={errorServidor} />
      <div className="sticky bottom-20 z-10 flex items-center justify-end gap-3 rounded-xl bg-white/90 p-3 shadow-xs backdrop-blur sm:bottom-4 dark:bg-gray-800/90">
        {isDirty && <span className="text-sm text-yellow-600 dark:text-yellow-400">Tiene cambios sin guardar</span>}
        <Button type="submit" variant="accent" disabled={!isValid || !isDirty} loading={isSubmitting}>Guardar cambios</Button>
      </div>
    </form>
  )
}

function DeviceFiles({ device, onChanged, onGoToData }: {
  device: CustomerDeviceResponseDto
  onChanged: (mensaje: string) => void
  onGoToData: () => void
}) {
  const [estado, setEstado] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null })
  const [borrando, setBorrando] = useState<string | null>(null)
  const lleno = device.files.length >= MAX_FILES_PER_DEVICE
  const publicos = device.files.filter((f) => f.isPublic)
  const privados = device.files.filter((f) => !f.isPublic)

  const subir = async (file: File | undefined, isPublic: boolean) => {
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

  const boton = (isPublic: boolean, texto: string, accept: string) => (
    <label className={`btn cursor-pointer ${isPublic ? 'bg-violet-500 text-white hover:bg-violet-600' : 'border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300'} ${estado.loading || lleno ? 'pointer-events-none opacity-60' : ''}`}>
      {estado.loading ? 'Subiendo…' : texto}
      <input type="file" accept={accept} className="sr-only" disabled={estado.loading || lleno}
        onChange={(e) => { void subir(e.target.files?.[0], isPublic); e.target.value = '' }} />
    </label>
  )

  const lista = (files: typeof device.files, vacio: string) => files.length === 0
    ? <p className="rounded-lg border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400">{vacio}</p>
    : (
      <ul className="grid gap-3 sm:grid-cols-2">
        {files.map((f) => (
          <li key={f.id} className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 dark:border-gray-700/60">
            <OwnerFileThumb deviceId={device.id} file={f} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">{f.fileName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{f.fileKind} · {Math.max(1, Math.round(f.sizeBytes / 1024))} KB</p>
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
    )

  return (
    <div className="space-y-6">
      {estado.error && <ServerErrorBanner message={estado.error} />}
      {lleno && <p className="text-sm text-gray-500">Llegó al máximo de {MAX_FILES_PER_DEVICE} archivos. Elimine alguno para subir otro.</p>}

      <section className={`${cardClass} space-y-4 p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Explica titulo="🌐 Fotos para compradores" texto="Muestran cómo está el equipo. Se ven en la página del certificado." />
          {boton(true, '+ Subir foto', '.jpg,.jpeg,.png,.webp,.heic')}
        </div>
        {publicos.length > 0 && !device.showInPublicView && (
          <p className="rounded-lg bg-yellow-500/15 px-3 py-2 text-sm text-yellow-700 dark:text-yellow-400">
            Estas fotos todavía <strong>no se ven</strong> porque su información está oculta.{' '}
            <button onClick={onGoToData} className="cursor-pointer font-semibold underline">Mostrarla en “Datos”</button>
          </p>
        )}
        {lista(publicos, 'Aún no hay fotos para compradores.')}
      </section>

      <section className={`${cardClass} space-y-4 p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Explica titulo="🔒 Factura y archivos privados" texto="La factura en PDF o fotos que solo quiere guardar usted." />
          {boton(false, '+ Subir archivo', DEVICE_FILE_ACCEPT)}
        </div>
        {lista(privados, 'Aún no hay archivos privados.')}
      </section>
      <p className="text-xs text-gray-500 dark:text-gray-400">Fotos JPG, PNG, WEBP o HEIC, o PDF. Hasta 10 MB cada uno · {device.files.length}/{MAX_FILES_PER_DEVICE} usados.</p>
    </div>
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

  const pasos = [
    ['Venda el equipo', 'Muéstrele el certificado al comprador (pestaña 📜 Certificado).'],
    ['Genere el código', 'Hágalo cuando ya esté vendido. Sirve una sola vez y vence en 7 días.'],
    ['Entrégueselo al comprador', 'Él crea su cuenta y agrega el equipo con ese código. El equipo sale de su cuenta.'],
  ]

  return (
    <section className={`${cardClass} p-5`}>
      <Explica titulo="¿Vendió el equipo? Páselo al nuevo dueño" texto="Así el certificado queda a nombre de quien lo compró." />
      <ol className="mb-6 grid gap-3 sm:grid-cols-3">
        {pasos.map(([t, d], i) => (
          <li key={t} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/30">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">{i + 1}</span>
            <p className="mt-2 text-sm font-semibold text-gray-800 dark:text-gray-100">{t}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{d}</p>
          </li>
        ))}
      </ol>
      {codigo ? (
        <div className="rounded-xl border-2 border-dashed border-violet-500/60 bg-violet-500/10 p-4 text-center">
          <p className="text-xs font-semibold uppercase text-violet-700 dark:text-violet-400">Código de transferencia</p>
          <p className="my-2 font-mono text-2xl font-bold tracking-wider text-gray-800 dark:text-gray-100">{codigo.transferCode}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Vence el {formatearFechaHora(codigo.expiresAt)}. <strong>Anótelo: no se volverá a mostrar.</strong></p>
        </div>
      ) : (
        <Button variant="accent" onClick={() => setConfirmando(true)}>Generar código de transferencia</Button>
      )}
      <Modal title="¿Ya vendió el equipo?" open={confirmando} onClose={() => setConfirmando(false)}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Dele este código solo a la persona que le compró el equipo. Cuando lo use, el equipo pasará a su cuenta y saldrá de la suya.
          </p>
          <ServerErrorBanner message={estado.error} />
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4 dark:border-gray-700/60">
            <Button variant="secondary" onClick={() => setConfirmando(false)} disabled={estado.loading}>Cancelar</Button>
            <Button variant="accent" onClick={generar} loading={estado.loading}>Sí, generar código</Button>
          </div>
        </div>
      </Modal>
    </section>
  )
}

import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { formatearFecha } from '../../../shared/utils/format'
import { cardClass, inputClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { CertificateStatusBadge, GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import type { PublicCertificateResponseDto } from '../../certificates/types/certificate.types'
import { getMyDevicesAsync } from '../api/myDevicesApi'
import { HowToLink } from './HowToLink'
import { LinkDeviceForm } from './LinkDeviceForm'

// Que significa el estado del certificado, en palabras del dueño
function estadoCertificado(c: PublicCertificateResponseDto | null) {
  if (!c) return { texto: 'Este equipo no tiene certificado.', tono: 'text-gray-500' }
  if (c.status === 'Vigente') return { texto: `Certificado válido hasta el ${formatearFecha(c.expiresAt)}.`, tono: 'text-green-600 dark:text-green-400' }
  if (c.status === 'Vencido') return { texto: 'El certificado venció. Pida una nueva revisión en un taller para renovarlo.', tono: 'text-yellow-600 dark:text-yellow-400' }
  return { texto: 'El taller anuló este certificado. Consulte con el taller.', tono: 'text-red-600 dark:text-red-400' }
}

// Mis equipos: los que el dueño agrego con el codigo que le dio el taller
export function MyDevicesView() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(`mis-equipos|${page}`, () => getMyDevicesAsync(page))
  const [linking, setLinking] = useState(false)
  const [codigo, setCodigo] = useState('')
  const vacio = data !== null && data.total === 0

  const verificar = (e: FormEvent) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) navigate(`/verificar/${limpio}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">
            Hola, {session?.fullName.split(' ')[0] ?? ''} 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Aquí guarda sus equipos certificados: muéstrelos a quien se los quiera comprar y transfiéralos cuando los venda.
          </p>
        </div>
        <Button variant="accent" onClick={() => setLinking(true)}>+ Agregar equipo</Button>
      </div>

      {loading && !data && <LoadingState text="Cargando sus equipos..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {/* Como agregar: abierto si no tiene equipos, plegado si ya tiene */}
      {data && (vacio ? (
        <section className={`${cardClass} p-6`}>
          <h2 className="mb-1 text-lg font-bold text-gray-800 dark:text-gray-100">Agregue su primer equipo</h2>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Solo necesita dos códigos que vienen con su equipo reparado o certificado:</p>
          <HowToLink />
          <div className="mt-6 flex justify-end">
            <Button variant="accent" onClick={() => setLinking(true)}>+ Agregar equipo</Button>
          </div>
        </section>
      ) : (
        <details className={`${cardClass} group p-0`}>
          <summary className="flex cursor-pointer list-none items-center justify-between p-4 text-sm font-medium text-gray-800 dark:text-gray-100">
            ¿Cómo agrego otro equipo? ¿De dónde saco los códigos?
            <span className="text-sky-500 transition group-open:rotate-45">+</span>
          </summary>
          <div className="px-4 pb-5"><HowToLink /></div>
        </details>
      ))}

      {data && data.items.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.items.map((d) => {
              const c = d.certificate
              const estado = estadoCertificado(c)
              return (
                <Link key={d.id} to={`/mi-cuenta/equipos/${d.id}`}
                  className={`${cardClass} block p-5 transition hover:shadow-md ${c ? `border-l-4 ${c.status === 'Vigente' ? 'border-green-500' : c.status === 'Vencido' ? 'border-yellow-500' : 'border-red-500'}` : ''}`}>
                  <p className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">{d.equipmentType}</p>
                  <h2 className="mt-1 text-lg font-bold text-gray-800 dark:text-gray-100">{d.alias ?? `${d.brand} ${d.model}`}</h2>
                  {d.alias && <p className="text-sm text-gray-500 dark:text-gray-400">{d.brand} {d.model}</p>}
                  {c && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <CertificateStatusBadge status={c.status} />
                      <GradeBadge grade={c.grade} score={c.score} />
                    </div>
                  )}
                  <p className={`mt-2 text-sm ${estado.tono}`}>{estado.texto}</p>
                  <p className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>📎 {d.files.length} archivo(s)</span>
                    <span>{d.showInPublicView ? '🌐 Visible para compradores' : '🔒 Info solo para usted'}</span>
                  </p>
                  <p className="mt-3 text-sm font-medium text-sky-600 dark:text-sky-400">Ver y editar →</p>
                </Link>
              )
            })}
          </div>
          <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}

      {/* Verificar otro equipo (por ejemplo, uno que va a comprar) */}
      <form onSubmit={verificar} className={`${cardClass} flex flex-wrap items-end gap-3 p-5`}>
        <div className="min-w-56 flex-1">
          <label htmlFor="codigo" className="text-sm font-medium text-gray-800 dark:text-gray-100">🔎 ¿Va a comprar un equipo? Verifique su certificado</label>
          <input id="codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Código debajo del QR, ej. AB12CD34EF"
            maxLength={20} className={`${inputClass()} mt-1 font-mono uppercase`} />
        </div>
        <Button type="submit" variant="secondary" disabled={!codigo.trim()}>Verificar</Button>
      </form>

      <Modal title="Agregar un equipo" open={linking} onClose={() => setLinking(false)}>
        <LinkDeviceForm onCancel={() => setLinking(false)} onSaved={(d) => { setLinking(false); navigate(`/mi-cuenta/equipos/${d.id}`) }} />
      </Modal>
    </div>
  )
}

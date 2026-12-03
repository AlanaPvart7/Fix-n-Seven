import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../shared/components/Button'
import { ErrorState, LoadingState } from '../../../shared/components/Feedback'
import { Modal } from '../../../shared/components/Modal'
import { Pagination } from '../../../shared/components/Pagination'
import { useFetch } from '../../../shared/hooks/useFetch'
import { cardClass, inputClass, textLinkClass } from '../../../shared/utils/styles'
import { useAuth } from '../../auth/context/useAuth'
import { GradeBadge } from '../../certificates/components/CertificateStatusBadge'
import { getMyDevicesAsync } from '../api/myDevicesApi'
import { estadoCertificado, iconoEquipo } from './DeviceStatus'
import { HowToLink } from './HowToLink'
import { LinkDeviceForm } from './LinkDeviceForm'

// Inicio del dueño: sus equipos y las tres cosas que puede hacer
export function MyDevicesView() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(`mis-equipos|${page}`, () => getMyDevicesAsync(page))
  const [modal, setModal] = useState<'agregar' | 'verificar' | null>(null)
  const vacio = data !== null && data.total === 0

  const acciones = [
    { icono: '➕', titulo: 'Agregar un equipo', texto: 'Con los códigos que le dio el taller', onClick: () => setModal('agregar'), destacado: true },
    { icono: '🔎', titulo: 'Verificar antes de comprar', texto: 'Revise el certificado de un equipo usado', onClick: () => setModal('verificar') },
    { icono: '📍', titulo: 'Buscar un taller', texto: 'Talleres certificados cerca de usted', onClick: () => navigate('/talleres') },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 md:text-3xl dark:text-gray-100">Hola, {session?.fullName.split(' ')[0] ?? ''} 👋</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sus equipos certificados, siempre a mano.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {acciones.map((a) => (
          <button key={a.titulo} onClick={a.onClick}
            className={`flex cursor-pointer items-center gap-3 rounded-xl p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${a.destacado ? 'bg-sky-500 text-white' : 'bg-white dark:bg-gray-800'}`}>
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl ${a.destacado ? 'bg-white/20' : 'bg-sky-500/10'}`}>{a.icono}</span>
            <span>
              <span className={`block font-semibold ${a.destacado ? '' : 'text-gray-800 dark:text-gray-100'}`}>{a.titulo}</span>
              <span className={`block text-xs ${a.destacado ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'}`}>{a.texto}</span>
            </span>
          </button>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-gray-800 dark:text-gray-100">
          Mis equipos {data && data.total > 0 && <span className="font-medium text-gray-400">({data.total})</span>}
        </h2>

        {loading && !data && <LoadingState text="Cargando sus equipos..." />}
        {error && <ErrorState message={error} onRetry={reload} />}

        {vacio && (
          <div className={`${cardClass} p-6`}>
            <p className="text-4xl">📦</p>
            <h3 className="mt-2 text-lg font-bold text-gray-800 dark:text-gray-100">Todavía no tiene equipos</h3>
            <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">Cuando un taller certifique su equipo, agréguelo así:</p>
            <HowToLink />
            <div className="mt-6"><Button variant="accent" onClick={() => setModal('agregar')}>+ Agregar mi primer equipo</Button></div>
          </div>
        )}

        {data && data.items.length > 0 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {data.items.map((d) => {
                const c = d.certificate
                const estado = estadoCertificado(c)
                return (
                  <Link key={d.id} to={`/mi-cuenta/equipos/${d.id}`}
                    className={`${cardClass} group flex gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md`}>
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-3xl dark:bg-gray-700/50">{iconoEquipo(d.equipmentType)}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-gray-800 dark:text-gray-100">{d.alias ?? `${d.brand} ${d.model}`}</h3>
                      <p className="truncate text-sm text-gray-500 dark:text-gray-400">{d.equipmentType} · {d.brand} {d.model}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${estado.fondo} ${estado.tono}`}>{estado.icono} {estado.corto}</span>
                        {c && <GradeBadge grade={c.grade} score={c.score} />}
                      </div>
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{estado.texto}</p>
                    </div>
                    <span className="self-center text-xl text-gray-300 transition group-hover:translate-x-1 group-hover:text-sky-500">›</span>
                  </Link>
                )
              })}
            </div>
            <Pagination page={page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              ¿No sabe de dónde salen los códigos? <Link to="/mi-cuenta/ayuda" className={textLinkClass}>Vea la ayuda</Link>.
            </p>
          </>
        )}
      </section>

      <Modal title="Agregar un equipo" open={modal === 'agregar'} onClose={() => setModal(null)}>
        <LinkDeviceForm onCancel={() => setModal(null)} onSaved={(d) => { setModal(null); navigate(`/mi-cuenta/equipos/${d.id}`) }} />
      </Modal>
      <Modal title="Verificar un equipo antes de comprarlo" open={modal === 'verificar'} onClose={() => setModal(null)}>
        <VerifyForm onGo={(codigo) => navigate(`/verificar/${codigo}`)} />
      </Modal>
    </div>
  )
}

// Abre la pagina publica del certificado (la misma que se ve al escanear el QR)
function VerifyForm({ onGo }: { onGo: (codigo: string) => void }) {
  const [codigo, setCodigo] = useState('')
  const enviar = (e: FormEvent) => {
    e.preventDefault()
    const limpio = codigo.trim().toUpperCase()
    if (limpio) onGo(limpio)
  }
  return (
    <form onSubmit={enviar} className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Escanee el QR del equipo con la cámara del celular, o escriba el código que está debajo del QR.
        Verá si el certificado es real, quién lo revisó y si sigue vigente.
      </p>
      <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ej. AB12CD34EF" maxLength={20} autoFocus
        aria-label="Código del certificado" className={`${inputClass()} font-mono uppercase`} />
      <div className="flex justify-end border-t border-gray-200 pt-4 dark:border-gray-700/60">
        <Button type="submit" variant="accent" disabled={!codigo.trim()}>Ver certificado</Button>
      </div>
    </form>
  )
}

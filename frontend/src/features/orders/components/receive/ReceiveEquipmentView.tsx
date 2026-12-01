import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { extraerMensajeErrorBackend } from '../../../../shared/api/errors'
import { PageHeader } from '../../../../shared/components/PageHeader'
import { cardClass } from '../../../../shared/utils/styles'
import { createCustomerAsync } from '../../../customers/api/customersApi'
import { createEquipmentAsync } from '../../../equipment/api/equipmentApi'
import { createOrderAsync } from '../../api/ordersApi'
import type { ProblemSchemaType } from '../../schemas/receive.schema'
import { StepCustomer } from './StepCustomer'
import { StepEquipment } from './StepEquipment'
import { StepProblem } from './StepProblem'
import { descripcionEquipo, nombreCliente, type CustomerChoice, type EquipmentChoice } from './receive.types'

const pasos = ['¿De quién es?', '¿Qué equipo es?', '¿Qué le pasa?']

// Recibir un equipo en 3 pasos: crea (si hace falta) el cliente y el equipo, y abre la orden.
// Reemplaza el camino largo Clientes -> Equipos -> Ordenes. Usa los mismos endpoints de siempre.
export function ReceiveEquipmentView() {
  const navigate = useNavigate()
  const [paso, setPaso] = useState(0)
  const [cliente, setCliente] = useState<CustomerChoice | null>(null)
  const [equipo, setEquipo] = useState<EquipmentChoice | null>(null)
  // Lo que ya se creo en la API: si falla un paso y se reintenta, no se duplica
  const [creado, setCreado] = useState<{ customerId?: string; equipmentId?: string }>({})
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const elegirCliente = (c: CustomerChoice) => {
    if (JSON.stringify(c) !== JSON.stringify(cliente)) { setEquipo(null); setCreado({}) }
    setCliente(c)
    setPaso(1)
  }
  const elegirEquipo = (e: EquipmentChoice) => {
    if (JSON.stringify(e) !== JSON.stringify(equipo)) setCreado((x) => ({ customerId: x.customerId }))
    setEquipo(e)
    setPaso(2)
  }

  const recibir = async (p: ProblemSchemaType) => {
    if (!cliente || !equipo) return
    setGuardando(true)
    setError(null)
    try {
      // 1. Cliente
      let customerId: string | null = null
      if (cliente.kind === 'existing') customerId = cliente.id
      if (cliente.kind === 'new') {
        customerId = creado.customerId
          ?? (await createCustomerAsync({ ...cliente.data, email: cliente.data.email || null })).id
        setCreado((x) => ({ ...x, customerId: customerId ?? undefined }))
      }
      // 2. Equipo
      let equipmentId: string
      if (equipo.kind === 'existing') equipmentId = equipo.id
      else {
        equipmentId = creado.equipmentId ?? (await createEquipmentAsync({
          customerId,
          categoryId: equipo.data.categoryId,
          identifier: equipo.data.identifier,
          brand: equipo.data.brand,
          model: equipo.data.model,
          currentUsage: equipo.data.currentUsage === '' ? null : Number(equipo.data.currentUsage),
        })).id
        setCreado((x) => ({ ...x, equipmentId }))
      }
      // 3. Orden
      const orden = await createOrderAsync({
        equipmentId,
        technicianId: p.technicianId || null,
        reportedIssue: p.reportedIssue,
        receivedCondition: p.receivedCondition || null,
      })
      navigate(`/app/ordenes/${orden.id}`, { state: { recibido: true } })
    } catch (e) {
      setError(extraerMensajeErrorBackend(e))
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Recibir equipo" subtitle="Registre en un solo lugar el cliente, el equipo y el problema. Al terminar se abre la orden de servicio." />

      {/* Pasos */}
      <ol className="mb-6 grid grid-cols-3 gap-2">
        {pasos.map((t, i) => {
          const hecho = i < paso
          const actual = i === paso
          return (
            <li key={t}>
              <button type="button" disabled={!hecho || guardando} onClick={() => setPaso(i)}
                className={`flex w-full items-center gap-2 rounded-lg border-b-4 px-1 pb-2 text-left text-sm ${actual
                  ? 'border-violet-500 font-semibold text-gray-800 dark:text-gray-100'
                  : hecho ? 'cursor-pointer border-green-500 text-gray-600 dark:text-gray-300' : 'border-gray-200 text-gray-400 dark:border-gray-700'}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${actual
                  ? 'bg-violet-500 text-white' : hecho ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500 dark:bg-gray-700'}`}>
                  {hecho ? '✓' : i + 1}
                </span>
                <span className="truncate">{t}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <section className={`${cardClass} p-5`}>
          {paso === 0 && <StepCustomer initial={cliente} onNext={elegirCliente} />}
          {paso === 1 && cliente && <StepEquipment customer={cliente} initial={equipo} onBack={() => setPaso(0)} onNext={elegirEquipo} />}
          {paso === 2 && <StepProblem saving={guardando} error={error} onBack={() => setPaso(1)} onSubmit={recibir} />}
        </section>

        {/* Resumen de lo elegido */}
        <aside className={`${cardClass} h-fit space-y-4 p-5 text-sm`}>
          <p className="text-xs font-semibold uppercase text-gray-400">Resumen</p>
          <div>
            <p className="text-xs text-gray-400">Cliente</p>
            <p className="font-medium text-gray-800 dark:text-gray-100">
              {cliente ? nombreCliente(cliente) : '—'}
              {cliente?.kind === 'new' && <span className="ml-1 text-xs text-violet-500">(nuevo)</span>}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Equipo</p>
            <p className="font-medium text-gray-800 dark:text-gray-100">
              {equipo ? descripcionEquipo(equipo) : '—'}
              {equipo?.kind === 'new' && <span className="ml-1 text-xs text-violet-500">(nuevo)</span>}
            </p>
          </div>
          <p className="border-t border-gray-100 pt-3 text-xs text-gray-500 dark:border-gray-700/60 dark:text-gray-400">
            Después: el técnico registra los trabajos y repuestos, cierra la orden y emite el certificado con QR.
          </p>
        </aside>
      </div>
    </div>
  )
}

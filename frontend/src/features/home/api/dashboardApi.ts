import type { Role } from '../../../shared/types/api.types'
import { hoyHonduras } from '../../../shared/utils/format'
import { getEmployeesAsync } from '../../employees/api/employeesApi'
import { getIncomeReportAsync } from '../../income/api/incomeApi'
import { getOrdersAsync } from '../../orders/api/ordersApi'
import type { OrderFilters, OrderSummaryResponseDto } from '../../orders/types/order.types'
import { getUpcomingRemindersAsync } from '../../reminders/api/remindersApi'
import { getReportsAsync } from '../../reports/api/reportsApi'
import { getMyWorkshopProfileAsync } from '../../workshops/api/workshopsApi'

// Resumen del dia para el Inicio. Junta varios endpoints que ya existen (no hay uno nuevo en la API):
// cada rol solo consulta lo que tiene permitido.
export interface Dashboard {
  sinTecnico: number | null        // ordenes Recibidas (sin tecnico)
  enProceso: number
  cerradas: number
  recientes: OrderSummaryResponseDto[]
  llamadasVencidas: number | null  // recordatorios vencidos o de hoy
  llamadasSemana: number | null
  cobradoMes: number | null        // solo Admin
  reportesNuevos: number | null    // solo Admin
  primerosPasos: { tecnico: boolean; orden: boolean; cerrada: boolean; perfil: boolean } | null   // solo Admin
}

const filtro = (status: OrderFilters['status']): OrderFilters => ({ status, technicianId: '', from: '', to: '' })
const total = async (status: OrderFilters['status']) => (await getOrdersAsync(filtro(status), 1, 1)).total

export async function getDashboardAsync(role: Role): Promise<Dashboard> {
  const esAdmin = role === 'Admin'
  const atiende = role === 'Admin' || role === 'Reception'
  const inicioMes = `${hoyHonduras().slice(0, 8)}01`

  const [sinTecnico, enProceso, cerradas, recientes, recordatorios, ingresos, reportes, tecnicos, perfil] = await Promise.all([
    atiende ? total('Recibida') : Promise.resolve(null),
    total('EnProceso'),
    total('Cerrada'),
    getOrdersAsync(filtro(''), 1, 5).then((r) => r.items),
    atiende ? getUpcomingRemindersAsync(7) : Promise.resolve(null),
    esAdmin ? getIncomeReportAsync(inicioMes, hoyHonduras(), 'day') : Promise.resolve(null),
    esAdmin ? getReportsAsync('Recibido', 1, 1).then((r) => r.total) : Promise.resolve(null),
    esAdmin ? getEmployeesAsync('Technician', 1, 1).then((r) => r.total) : Promise.resolve(null),
    esAdmin ? getMyWorkshopProfileAsync() : Promise.resolve(null),
  ])

  return {
    sinTecnico,
    enProceso,
    cerradas,
    recientes,
    llamadasVencidas: recordatorios ? recordatorios.filter((r) => r.isOverdue || r.daysLeft === 0).length : null,
    llamadasSemana: recordatorios ? recordatorios.length : null,
    cobradoMes: ingresos ? ingresos.totalCollected : null,
    reportesNuevos: reportes,
    primerosPasos: esAdmin
      ? {
          tecnico: (tecnicos ?? 0) > 0,
          orden: (sinTecnico ?? 0) + enProceso + cerradas > 0,
          cerrada: cerradas > 0,
          perfil: perfil?.isListed ?? false,
        }
      : null,
  }
}

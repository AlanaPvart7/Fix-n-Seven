const zona = 'America/Tegucigalpa'

export const formatearFecha = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString('es-HN', { timeZone: zona, day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export const formatearFechaHora = (iso: string | null | undefined): string =>
  iso
    ? new Date(iso).toLocaleString('es-HN', {
        timeZone: zona, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : '—'

export const formatearDinero = (valor: number): string =>
  `L ${valor.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

// Fecha de hoy en Honduras como yyyy-mm-dd (para inputs type="date")
export const hoyHonduras = (): string => new Date().toLocaleDateString('en-CA', { timeZone: zona })

// Fecha sin hora (DateOnly del backend, "2026-12-01"): se muestra tal cual, sin correr por zona horaria
export const formatearFechaSola = (yyyyMmDd: string | null | undefined): string => {
  if (!yyyyMmDd) return '—'
  const [y, m, d] = yyyyMmDd.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' })
}

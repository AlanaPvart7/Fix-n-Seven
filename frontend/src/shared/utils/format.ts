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

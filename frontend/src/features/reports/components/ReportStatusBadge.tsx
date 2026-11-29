import { Badge, type BadgeTone } from '../../../shared/components/Badge'
import { REPORT_STATUS_LABELS, type ReportStatus } from '../types/report.types'

const tone: Record<ReportStatus, BadgeTone> = { Recibido: 'sky', EnRevision: 'yellow', Aceptado: 'green', Rechazado: 'gray' }

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  return <Badge tone={tone[status] ?? 'gray'}>{REPORT_STATUS_LABELS[status] ?? status}</Badge>
}

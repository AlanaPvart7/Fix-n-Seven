import { Badge, type BadgeTone } from '../../../shared/components/Badge'
import type { CertificateGrade, CertificateStatus } from '../types/certificate.types'

const statusTone: Record<CertificateStatus, BadgeTone> = { Vigente: 'green', Vencido: 'yellow', Revocado: 'red' }
const gradeTone: Record<CertificateGrade, BadgeTone> = { Excelente: 'violet', Bueno: 'sky', Regular: 'yellow', Reprobado: 'red' }

export function CertificateStatusBadge({ status }: { status: CertificateStatus }) {
  return <Badge tone={statusTone[status]}>{status}</Badge>
}

export function GradeBadge({ grade, score }: { grade: CertificateGrade; score: number }) {
  return <Badge tone={gradeTone[grade]}>{grade} · {score}/100</Badge>
}

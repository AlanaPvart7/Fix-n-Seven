import { Button } from './Button'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (total <= pageSize) return null
  return (
    <div className="mt-6 flex items-center justify-between text-sm text-slate-400">
      <span>Página <strong className="text-white">{page}</strong> de {pages} · {total} registros</span>
      <div className="flex gap-2">
        <Button variant="ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Anterior</Button>
        <Button variant="ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>Siguiente →</Button>
      </div>
    </div>
  )
}

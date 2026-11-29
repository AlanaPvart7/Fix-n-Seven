interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}

// Paginacion de Mosaic: "Mostrando X a Y de Z" + Anterior / Siguiente
export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  if (total === 0) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const btn = 'btn border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:hover:border-gray-600'
  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Mostrando <span className="font-medium text-gray-600 dark:text-gray-300">{from}</span> a{' '}
        <span className="font-medium text-gray-600 dark:text-gray-300">{to}</span> de{' '}
        <span className="font-medium text-gray-600 dark:text-gray-300">{total}</span>
      </div>
      {pages > 1 && (
        <nav className="flex gap-2" aria-label="Paginación">
          <button className={`${btn} text-gray-800 disabled:cursor-not-allowed disabled:text-gray-300 dark:text-gray-300 dark:disabled:text-gray-600`}
            disabled={page <= 1} onClick={() => onChange(page - 1)}>&lt;- Anterior</button>
          <button className={`${btn} text-gray-800 disabled:cursor-not-allowed disabled:text-gray-300 dark:text-gray-300 dark:disabled:text-gray-600`}
            disabled={page >= pages} onClick={() => onChange(page + 1)}>Siguiente -&gt;</button>
        </nav>
      )}
    </div>
  )
}

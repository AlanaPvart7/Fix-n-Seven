// Logo de Fix n' Seven: llave + el 7, en el violeta de la plantilla
export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-violet-500" />
      <path d="M9 9h14l-7 15h-3.6l6-12H9z" className="fill-white" />
    </svg>
  )
}

export function Brand({ showName = true }: { showName?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <BrandLogo />
      {showName && <span className="text-lg font-bold text-gray-800 dark:text-gray-100">Fix n' Seven</span>}
    </div>
  )
}

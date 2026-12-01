// Icono ⓘ con una explicacion corta al pasar el mouse o al enfocarlo con el teclado (tambien en celular al tocarlo)
export function InfoTip({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`group relative inline-flex align-middle ${className}`}>
      <button type="button" aria-label={text} tabIndex={0}
        className="ml-1 inline-flex h-4 w-4 cursor-help items-center justify-center rounded-full bg-gray-200 text-[10px] font-bold text-gray-600 hover:bg-violet-500 hover:text-white dark:bg-gray-700 dark:text-gray-300">
        i
      </button>
      <span role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-lg bg-gray-900 px-3 py-2 text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-gray-100 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100 dark:bg-gray-700">
        {text}
      </span>
    </span>
  )
}

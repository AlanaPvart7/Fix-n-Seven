// Clases del Design System (patrones de Mosaic), en un solo lugar

export const inputClass = (hasError?: boolean) =>
  `form-input w-full ${hasError ? 'border-yellow-500! hover:border-yellow-500! focus:border-yellow-500!' : ''}`

export const selectClass = (hasError?: boolean) =>
  `form-select w-full ${hasError ? 'border-yellow-500! hover:border-yellow-500! focus:border-yellow-500!' : ''}`

export const cardClass = 'bg-white dark:bg-gray-800 shadow-xs rounded-xl'

export const tableHeadClass =
  'text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20 border-t border-b border-gray-100 dark:border-gray-700/60'

// Enlace con forma de boton secundario (para <Link>)
export const linkButtonSecondaryClass =
  'btn gap-2 border-gray-200 bg-white text-gray-800 hover:border-gray-300 dark:border-gray-700/60 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600'

export const textLinkClass = 'font-medium text-violet-500 hover:text-violet-600 dark:hover:text-violet-400'

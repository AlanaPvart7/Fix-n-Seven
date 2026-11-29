// Clases del Design System (patrones de Mosaic), en un solo lugar

export const inputClass = (hasError?: boolean) =>
  `form-input w-full ${hasError ? 'border-yellow-500! hover:border-yellow-500! focus:border-yellow-500!' : ''}`

export const selectClass = (hasError?: boolean) =>
  `form-select w-full ${hasError ? 'border-yellow-500! hover:border-yellow-500! focus:border-yellow-500!' : ''}`

export const cardClass = 'bg-white dark:bg-gray-800 shadow-xs rounded-xl'

export const tableHeadClass =
  'text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20 border-t border-b border-gray-100 dark:border-gray-700/60'

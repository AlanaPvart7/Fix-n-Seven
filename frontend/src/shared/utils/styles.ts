// Clases de input/select/textarea del Design System, segun haya error o no
export const inputClass = (hasError?: boolean) =>
  `w-full rounded-lg border bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition-colors focus:outline-none disabled:opacity-60 ${
    hasError ? 'border-amber-500 focus:border-amber-400' : 'border-slate-700 focus:border-teal-500'
  }`

export const cardClass = 'rounded-xl border border-slate-800 bg-slate-800/60 p-5'

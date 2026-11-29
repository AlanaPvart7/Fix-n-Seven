import type { ReactNode } from 'react'

export type BadgeTone = 'gray' | 'teal' | 'amber' | 'red' | 'green' | 'blue'

const tones: Record<BadgeTone, string> = {
  gray: 'bg-slate-500/10 text-slate-300 border-slate-500/30',
  teal: 'bg-teal-500/10 text-teal-300 border-teal-500/30',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  red: 'bg-red-500/10 text-red-300 border-red-500/30',
  green: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  blue: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
}

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

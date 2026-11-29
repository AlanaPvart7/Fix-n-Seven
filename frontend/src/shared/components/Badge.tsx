import type { ReactNode } from 'react'

export type BadgeTone = 'gray' | 'violet' | 'yellow' | 'red' | 'green' | 'sky'

const tones: Record<BadgeTone, string> = {
  gray: 'bg-gray-500/20 text-gray-600 dark:text-gray-400',
  violet: 'bg-violet-500/20 text-violet-700 dark:text-violet-400',
  yellow: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
  red: 'bg-red-500/20 text-red-700 dark:text-red-400',
  green: 'bg-green-500/20 text-green-700 dark:text-green-400',
  sky: 'bg-sky-500/20 text-sky-700 dark:text-sky-400',
}

export function Badge({ tone = 'gray', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-center text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

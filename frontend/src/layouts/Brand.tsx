export function Brand({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm'
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${box} flex items-center justify-center rounded-lg bg-teal-600 font-black text-white shadow`}>F7</div>
      <span className={`${size === 'sm' ? 'text-lg' : 'text-xl'} font-bold tracking-tight text-white`}>Fix n' Seven</span>
    </div>
  )
}

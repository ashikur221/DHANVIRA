import { cn } from '../../utils/cn'

export function ProgressBar({ value = 0, max = 100, tone = 'heritage', className, showLabel = false }) {
  const pct = Math.min(100, max > 0 ? (value / max) * 100 : 0)
  const tones = {
    heritage: 'bg-[var(--color-heritage)]',
    burgundy: 'bg-[var(--color-burgundy)]',
    gold: 'bg-[var(--color-gold)]',
    amber: 'bg-[#9a6b1f]',
    blue: 'bg-[#3d5a80]',
  }
  return (
    <div className={cn('w-full', className)}>
      <div className="h-2 w-full rounded-full bg-[var(--surface-2)] border border-[var(--border)] overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', tones[tone] || tones.heritage)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <p className="text-[0.7rem] text-[var(--text-faint)] mt-1 tnum">{Math.round(pct)}%</p>
      )}
    </div>
  )
}

export function ProgressRing({ value = 0, max = 100, size = 84, stroke = 8, tone = '#c5a15b', children }) {
  const pct = Math.min(1, max > 0 ? value / max : 0)
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={tone} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

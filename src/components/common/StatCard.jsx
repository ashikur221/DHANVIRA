import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Card } from './Card'
import { formatCurrency } from '../../utils/format'
import { useStore } from '../../context/AppContext'
import { cn } from '../../utils/cn'

export function StatCard({ label, value, sub, icon: Icon, tone = 'heritage', trend }) {
  const { settings } = useStore()
  const tones = {
    heritage: 'bg-[var(--color-heritage)] text-[#f0ead8]',
    burgundy: 'bg-[var(--color-burgundy)] text-[#f6e8ea]',
    gold: 'bg-[var(--color-gold)] text-[#241e10]',
    light: 'bg-[var(--surface-2)] text-[var(--text)]',
  }
  return (
    <Card hover className="p-4 flex items-start gap-3.5">
      {Icon && (
        <div className={cn('shrink-0 w-10 h-10 rounded-xl flex items-center justify-center', tones[tone])}>
          <Icon size={18} strokeWidth={1.8} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--text-faint)]">{label}</p>
        <p className="font-display text-xl sm:text-2xl font-semibold tnum text-[var(--text)] truncate">
          {typeof value === 'number' ? formatCurrency(value, settings.currency) : value}
        </p>
        {(sub || trend) && (
          <p className="text-[0.72rem] text-[var(--text-soft)] mt-0.5 flex items-center gap-1">
            {trend === 'up' && <ArrowUpRight size={13} className="text-[var(--color-success)]" />}
            {trend === 'down' && <ArrowDownRight size={13} className="text-[var(--color-danger)]" />}
            {sub}
          </p>
        )}
      </div>
    </Card>
  )
}

import { ArrowDownLeft, ArrowUpRight, Repeat } from 'lucide-react'
import { CategoryBadge } from './Badge'
import { Money } from './Money'
import { formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'

export function TransactionItem({ txn, showScope = false, businessName }) {
  const isIncome = txn.type === 'income'
  const isTransfer = txn.type === 'transfer'
  const Icon = isTransfer ? Repeat : isIncome ? ArrowDownLeft : ArrowUpRight
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--border)] last:border-0">
      <div className={cn(
        'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
        isIncome ? 'bg-[#e3efe9] text-[var(--color-success)]' : isTransfer ? 'bg-[var(--surface-2)] text-[var(--text-soft)]' : 'bg-[#f4e6e8] text-[var(--color-danger)]'
      )}>
        <Icon size={16} strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--text)] truncate">{txn.description}</p>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <CategoryBadge category={txn.category} />
          <span className="text-[0.7rem] text-[var(--text-faint)]">{formatDate(txn.date, 'dd MMM')}</span>
          {showScope && txn.scope === 'business' && businessName && (
            <span className="text-[0.7rem] text-[var(--color-gold)] font-semibold">{businessName}</span>
          )}
        </div>
      </div>
      <div className="text-right shrink-0">
        <Money
          value={isIncome ? txn.amount : -txn.amount}
          sign
          className={cn('text-sm', isIncome ? 'text-[var(--color-success)]' : 'text-[var(--text)]')}
        />
        <p className="text-[0.68rem] text-[var(--text-faint)] capitalize mt-0.5">{txn.method || '—'}</p>
      </div>
    </div>
  )
}

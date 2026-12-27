import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react'
import { useStore } from '../../context/AppContext'
import { cn } from '../../utils/cn'

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}
const colors = {
  success: 'text-[var(--color-success)]',
  error: 'text-[var(--color-danger)]',
  warning: 'text-[var(--color-warning)]',
  info: 'text-[var(--color-info)]',
}

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm no-print">
      {toasts.map((t) => {
        const Icon = icons[t.type] || icons.success
        return (
          <div key={t.id} className={cn('toast-in card flex items-center gap-3 px-4 py-3', colors[t.type])}>
            <Icon size={18} className="shrink-0" />
            <p className="text-sm text-[var(--text)]">{t.message}</p>
          </div>
        )
      })}
    </div>
  )
}

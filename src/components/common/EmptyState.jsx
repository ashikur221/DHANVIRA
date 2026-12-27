import { Inbox } from 'lucide-react'

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mb-3">
        <Icon size={20} className="text-[var(--text-faint)]" />
      </div>
      <p className="font-display text-lg font-semibold text-[var(--text)]">{title}</p>
      {message && <p className="text-sm text-[var(--text-soft)] mt-1 max-w-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

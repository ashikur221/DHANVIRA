import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, Wallet, Bell, CheckCheck, TrendingUp, AlertTriangle, Info, CalendarClock, ArrowRight } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { EmptyState } from '../../components/common/EmptyState'
import { useStore } from '../../context/AppContext'
import { timeAgo } from '../../utils/format'
import { cn } from '../../utils/cn'

const typeMeta = {
  budget: { icon: Wallet, tone: 'amber', label: 'Budget' },
  receivable: { icon: TrendingUp, tone: 'burgundy', label: 'Receivable' },
  goal: { icon: Bell, tone: 'emerald', label: 'Goal' },
  payment: { icon: CalendarClock, tone: 'blue', label: 'Payment' },
  summary: { icon: Info, tone: 'sand', label: 'Summary' },
  business: { icon: BellRing, tone: 'gold', label: 'Business' },
}

export function AlertsPage() {
  const { db, markNotificationRead, markAllNotificationsRead, toast } = useStore()
  const [filter, setFilter] = useState('all')

  const items = db.notifications
    .filter((n) => filter === 'all' || (filter === 'unread' ? !n.read : n.read))
    .sort((a, b) => b.time.localeCompare(a.time))

  const unread = db.notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-5 fade-up max-w-3xl">
      <PageHeader
        eyebrow="Smart Alerts"
        title="Notification Center"
        subtitle={`${unread} unread alert${unread === 1 ? '' : 's'}`}
        actions={unread > 0 && <button className="btn btn-outline" onClick={() => { markAllNotificationsRead(); toast('All alerts marked read', 'info') }}><CheckCheck size={15} /> Mark all read</button>}
      />

      <div className="flex gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-1 w-fit">
        {[['all', 'All'], ['unread', 'Unread'], ['read', 'Read']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)}
            className={cn('px-4 py-2 text-xs font-semibold rounded-lg transition-colors',
              filter === k ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)] hover:text-[var(--text)]')}>
            {l}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <Card><EmptyState icon={BellRing} title="No alerts" message="You're all caught up." /></Card>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => {
            const meta = typeMeta[n.type] || typeMeta.summary
            const Icon = meta.icon
            return (
              <Card key={n.id} className={cn('p-4 flex gap-3.5 transition-opacity', !n.read && 'border-l-4')} style={!n.read ? { borderLeftColor: 'var(--color-gold)' } : undefined}>
                <div className="w-10 h-10 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <Icon size={17} className="text-[var(--color-heritage)] dark:text-[#9fd8c4]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={cn('text-sm', n.read ? 'font-medium text-[var(--text-soft)]' : 'font-bold text-[var(--text)]')}>{n.title}</p>
                      {!n.read && <Badge tone="gold">New</Badge>}
                    </div>
                    <span className="text-[0.7rem] text-[var(--text-faint)] whitespace-nowrap">{timeAgo(n.time)}</span>
                  </div>
                  <p className="text-sm text-[var(--text-soft)] mt-1">{n.message}</p>
                  <div className="flex items-center gap-3 mt-2.5">
                    {n.link && (
                      <Link to={n.link} onClick={() => !n.read && markNotificationRead(n.id)}
                        className="text-xs font-semibold text-[var(--color-gold)] hover:underline flex items-center gap-1">
                        View <ArrowRight size={12} />
                      </Link>
                    )}
                    {!n.read && (
                      <button className="text-xs text-[var(--text-faint)] hover:text-[var(--text)]" onClick={() => markNotificationRead(n.id)}>
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
      <p className="text-[0.7rem] text-[var(--text-faint)] flex items-center gap-1.5"><AlertTriangle size={12} /> Demo alerts only — no real notifications are sent.</p>
    </div>
  )
}

import { Bell, Menu, Moon, Sun, LogOut } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../../context/AppContext'
import { formatDate } from '../../utils/format'
import { SidebarContent } from './Sidebar'

const titles = [
  { match: /^\/$/, title: 'Overview' },
  { match: /^\/personal\/income/, title: 'Income Management' },
  { match: /^\/personal\/expenses/, title: 'Expense Management' },
  { match: /^\/personal\/accounts/, title: 'Accounts & Wallets' },
  { match: /^\/personal\/cash/, title: 'Cash in Hand' },
  { match: /^\/personal\/budgets/, title: 'Budget Management' },
  { match: /^\/personal\/savings/, title: 'Savings' },
  { match: /^\/personal/, title: 'Personal Finance' },
  { match: /^\/business\/businesses/, title: 'Business Management' },
  { match: /^\/business\/sales/, title: 'Sales & Revenue' },
  { match: /^\/business\/purchases/, title: 'Purchases & Expenses' },
  { match: /^\/business\/customers/, title: 'Customers' },
  { match: /^\/business\/suppliers/, title: 'Suppliers' },
  { match: /^\/business\/receivables/, title: 'Receivables' },
  { match: /^\/business\/payables/, title: 'Payables' },
  { match: /^\/business\/reports/, title: 'Business Reports' },
  { match: /^\/business/, title: 'Business Finance' },
  { match: /^\/bahi-khata/, title: 'Bahi Khata' },
  { match: /^\/wealth/, title: 'Wealth Management' },
  { match: /^\/savings/, title: 'Savings & Goals' },
  { match: /^\/reports/, title: 'Reports & Analytics' },
  { match: /^\/family/, title: 'Family Management' },
  { match: /^\/alerts/, title: 'Smart Alerts' },
  { match: /^\/tasks/, title: 'Notebook' },
  { match: /^\/vault/, title: 'Secure Vault' },
  { match: /^\/settings/, title: 'Settings' },
]

export function Topbar() {
  const { setMobileNavOpen, theme, updateSettings, unreadCount, settings, apiEnabled, session, logout } = useStore()
  const location = useLocation()
  const navigate = useNavigate()
  const current = titles.find((t) => t.match.test(location.pathname))

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md no-print">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <button
          className="btn btn-ghost btn-icon lg:hidden"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="hidden sm:block">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--text-faint)]">
            {formatDate(new Date(), 'EEEE, dd MMMM yyyy')}
          </p>
          <h2 className="font-display text-lg font-semibold text-[var(--text)] leading-tight">{current?.title || 'DHANVIRA'}</h2>
        </div>

        <div className="flex-1" />

        <button
          className="btn btn-ghost btn-icon relative"
          onClick={() => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <Link to="/alerts" className="btn btn-ghost btn-icon relative" aria-label={`Notifications (${unreadCount} unread)`}>
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[var(--color-burgundy)] text-white text-[0.6rem] font-bold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </Link>

        <button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-[var(--surface-2)] transition-colors"
          aria-label="Open settings"
        >
          <div className="w-8 h-8 rounded-full bg-[var(--color-heritage)] text-[#f0ead8] flex items-center justify-center text-xs font-bold">
            {settings.profileName.split(' ').map((w) => w[0]).slice(0, 2).join('')}
          </div>
          <span className="hidden md:block text-sm font-medium text-[var(--text)]">{settings.profileName.split(' ')[0]}</span>
        </button>

        {apiEnabled && session?.accessToken && (
          <button
            className="btn btn-ghost btn-icon"
            onClick={async () => { await logout(); navigate('/login') }}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        )}
      </div>
    </header>
  )
}

export function MobileDrawer() {
  const { mobileNavOpen, setMobileNavOpen } = useStore()
  if (!mobileNavOpen) return null
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
      <div className="absolute left-0 top-0 h-full w-[280px] shadow-[var(--shadow-lg)]" style={{ background: 'var(--sidebar-bg)' }}>
        <SidebarContent collapsed={false} onNavigate={() => setMobileNavOpen(false)} />
      </div>
    </div>
  )
}

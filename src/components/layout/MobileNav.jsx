import { NavLink } from 'react-router-dom'
import { LayoutDashboard, BookOpenText, Landmark, BarChart3, Menu } from 'lucide-react'
import { useStore } from '../../context/AppContext'
import { cn } from '../../utils/cn'

const items = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/bahi-khata', label: 'Bahi Khata', icon: BookOpenText },
  { to: '/wealth', label: 'Wealth', icon: Landmark },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

export function MobileNav() {
  const { setMobileNavOpen } = useStore()
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] no-print">
      <div className="grid grid-cols-5 h-16">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cn(
              'flex flex-col items-center justify-center gap-0.5 text-[0.62rem] font-semibold transition-colors',
              isActive ? 'text-[var(--color-gold)]' : 'text-[var(--text-faint)]'
            )}
          >
            <Icon size={19} strokeWidth={1.9} />
            {label}
          </NavLink>
        ))}
        <button
          onClick={() => setMobileNavOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[0.62rem] font-semibold text-[var(--text-faint)]"
          aria-label="Open full menu"
        >
          <Menu size={19} strokeWidth={1.9} />
          Menu
        </button>
      </div>
    </nav>
  )
}

import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Wallet, Landmark, BookOpenText, TrendingUp,
  Target, BarChart3, Users, Bell, Settings, Building2, ShoppingBag,
  HandCoins, Truck, UserRound, Factory, Receipt, FileBarChart,
  ChevronDown, Landmark as BankIcon, PieChart, ScrollText, ListTodo, ShieldCheck, Banknote,
} from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../../context/AppContext'
import { cn } from '../../utils/cn'

const groups = [
  {
    label: 'Personal',
    items: [
      { to: '/personal', label: 'Overview', icon: Wallet, end: true },
      { to: '/personal/income', label: 'Income', icon: HandCoins },
      { to: '/personal/expenses', label: 'Expenses', icon: Receipt },
      { to: '/personal/accounts', label: 'Accounts & Wallets', icon: BankIcon },
      { to: '/personal/cash', label: 'Cash in Hand', icon: Banknote },
      { to: '/personal/budgets', label: 'Budget', icon: PieChart },
    ],
  },
  {
    label: 'Business',
    items: [
      { to: '/business', label: 'Overview', icon: Factory, end: true },
      { to: '/business/businesses', label: 'Businesses', icon: Building2 },
      { to: '/business/sales', label: 'Sales & Revenue', icon: TrendingUp },
      { to: '/business/purchases', label: 'Purchases', icon: ShoppingBag },
      { to: '/business/customers', label: 'Customers', icon: UserRound },
      { to: '/business/suppliers', label: 'Suppliers', icon: Truck },
      { to: '/business/receivables', label: 'Receivables', icon: HandCoins },
      { to: '/business/payables', label: 'Payables', icon: Receipt },
      { to: '/business/reports', label: 'Business Reports', icon: FileBarChart },
    ],
  },
]

const singles = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/bahi-khata', label: 'Bahi Khata', icon: BookOpenText },
  { to: '/wealth', label: 'Wealth Management', icon: Landmark },
  { to: '/savings', label: 'Savings & Goals', icon: Target },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/family', label: 'Family', icon: Users },
  { to: '/alerts', label: 'Smart Alerts', icon: Bell },
  { to: '/tasks', label: 'Notebook', icon: ListTodo },
  { to: '/vault', label: 'Secure Vault', icon: ShieldCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function NavItems({ collapsed, onNavigate }) {
  const location = useLocation()
  const [openGroups, setOpenGroups] = useState({ Personal: true, Business: false })

  const isActive = (to, end) => (end ? location.pathname === to : location.pathname.startsWith(to))

  return (
    <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-1">
      {singles.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={cn('nav-link', isActive(to, end) && 'active')}
        >
          <Icon size={17} strokeWidth={1.9} className="shrink-0" />
          {!collapsed && <span>{label}</span>}
        </NavLink>
      ))}

      {!collapsed && groups.map((g) => {
        const groupActive = g.items.some((i) => isActive(i.to, i.end))
        const open = openGroups[g.label] || groupActive
        return (
          <div key={g.label} className="pt-3">
            <button
              className="nav-group-btn"
              onClick={() => setOpenGroups((s) => ({ ...s, [g.label]: !open }))}
              aria-expanded={open}
            >
              <span>{g.label} Finance</span>
              <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
            </button>
            {open && (
              <div className="mt-1 space-y-0.5 pl-1">
                {g.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={cn('nav-link', isActive(to, end) && 'active')}
                  >
                    <Icon size={15} strokeWidth={1.9} className="shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        )
      })}

      {collapsed && groups.map((g) => (
        <div key={g.label} className="pt-2 border-t border-white/10 mt-2">
          {g.items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={label} onClick={onNavigate} className={cn('nav-link', isActive(to, end) && 'active')}>
              <Icon size={16} strokeWidth={1.9} />
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}

export function SidebarContent({ collapsed, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      <div className={cn('flex items-center gap-3 px-5 pt-6 pb-5', collapsed && 'justify-center px-2')}>
        <div className="w-10 h-10 rounded-xl gold-hairline flex items-center justify-center shrink-0" style={{ background: 'rgba(197,161,91,0.12)' }}>
          <ScrollText size={20} className="text-[var(--color-gold)]" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-display text-[1.35rem] font-bold tracking-wide text-[#f0ead8] leading-none">DHANVIRA</p>
            <p className="text-[0.62rem] uppercase tracking-[0.18em] text-[var(--sidebar-muted)] mt-1">The Art of Managing Wealth</p>
          </div>
        )}
      </div>
      <div className="divider-gold mx-5" />
      <NavItems collapsed={collapsed} onNavigate={onNavigate} />
      <div className="px-4 py-4 border-t border-white/10">
        {!collapsed && (
          <p className="text-[0.65rem] text-[var(--sidebar-muted)] leading-relaxed">
            Demo environment — all figures are illustrative.
          </p>
        )}
      </div>
    </div>
  )
}

export function Sidebar({ className }) {
  const { sidebarCollapsed, setSidebarCollapsed } = useStore()
  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col h-screen sticky top-0 shrink-0 transition-all duration-200',
        className
      )}
      style={{
        width: sidebarCollapsed ? 68 : 264,
        background: 'var(--sidebar-bg)',
        color: 'var(--sidebar-text)',
      }}
    >
      <SidebarContent collapsed={sidebarCollapsed} />
      <button
        onClick={() => setSidebarCollapsed((c) => !c)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[var(--color-gold)] text-[#241e10] flex items-center justify-center shadow-md hover:brightness-105"
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={sidebarCollapsed ? 'Expand' : 'Collapse'}
      >
        <ChevronDown size={13} className={cn('transition-transform', sidebarCollapsed ? '-rotate-90' : 'rotate-90')} />
      </button>
    </aside>
  )
}

import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Landmark, Wallet, TrendingUp, PiggyBank, ArrowRight, BellRing,
  Target, Sparkles, Scale, Receipt,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { useChartColors, compactCurrency } from '../../components/charts/chartTheme'
import { TransactionItem } from '../../components/common/TransactionItem'
import { ProgressBar } from '../../components/common/Progress'
import { Badge } from '../../components/common/Badge'
import { EmptyState } from '../../components/common/EmptyState'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency } from '../../utils/format'
import { sum, byMonth } from '../../utils/calc'
import { cn } from '../../utils/cn'

const RANGES = [
  { key: 'month', label: 'This month' },
  { key: 'quarter', label: '3 months' },
  { key: 'half', label: '6 months' },
  { key: 'year', label: '12 months' },
]

const rangeToMonths = { month: 1, quarter: 3, half: 6, year: 12 }

export function Dashboard() {
  const { db, settings } = useStore()
  const [range, setRange] = useState('half')
  const colors = useChartColors()

  const months = rangeToMonths[range]
  const cutoff = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - (months - 1))
    d.setDate(1)
    return d
  }, [months])
  const inView = useCallback((t) => new Date(t.date) >= cutoff, [cutoff])

  const fin = useFinance()
  const recent = fin.transactions.filter(inView).slice(0, 8)

  const incomeExpenseData = useMemo(() => {
    const inc = byMonth(fin.personalTxns.filter((t) => t.type === 'income' && inView(t)), (t) => t.date, (t) => t.amount, months)
    const exp = byMonth(fin.personalTxns.filter((t) => t.type === 'expense' && inView(t)), (t) => t.date, (t) => t.amount, months)
    return inc.map((x, i) => ({ name: x.name, Income: x.value, Expenses: exp[i].value }))
  }, [fin.personalTxns, months, inView])

  const wealthData = useMemo(() =>
    fin.series.wealth.slice(-months),
  [fin.series.wealth, months])

  const scopeData = [
    { name: 'Personal', value: fin.personalNetWorth },
    { name: 'Business', value: fin.businessValue },
  ]

  const expenseBreakdown = useMemo(() => {
    const exp = fin.pTx.filter((t) => t.type === 'expense' && t.scope === 'personal')
    const map = {}
    exp.forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, value]) => ({ name, value }))
  }, [fin.pTx])

  const expenseTotal = sum(expenseBreakdown, (e) => e.value)
  const PIE_COLORS = ['#123d32', '#6e2635', '#c5a15b', '#3d5a80', '#9a6b1f', '#8a8271']

  const alerts = db.notifications.filter((n) => !n.read).slice(0, 3)
  const savings = fin.monthlySavings
  const topGoals = db.goals.slice(0, 4)

  const highlights = [
    { text: `Personal savings rate at ${Math.round(fin.savingsRate * 100)}% this month`, tone: 'emerald' },
    { text: `Receivables of ${formatCurrency(fin.receivables, settings.currency)} outstanding across ${db.customers.length} customers`, tone: 'amber' },
    { text: `Total assets valued at ${formatCurrency(fin.personalAssets + fin.businessAssets, settings.currency)}`, tone: 'blue' },
  ]

  const rangeSwitch = (
    <div className="flex gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-1">
      {RANGES.map((r) => (
        <button
          key={r.key}
          onClick={() => setRange(r.key)}
          className={cn(
            'px-2.5 py-1 text-[0.7rem] font-semibold rounded-md transition-colors',
            range === r.key ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)] hover:text-[var(--text)]'
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Dhansampada"
        title="Wealth at a Glance"
        subtitle="Your consolidated personal and business financial position, drawn from the Bahi Khata."
        actions={rangeSwitch}
      />

      {/* hero net worth strip */}
      <Card className="arch-top px-5 sm:px-7 py-6 relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-1/2 opacity-[0.05] pointer-events-none" style={{ background: 'radial-gradient(circle at 80% 20%, var(--color-gold), transparent 60%)' }} />
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 relative">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[var(--text-faint)]">Total Net Worth</p>
            <p className="font-display text-4xl sm:text-5xl font-bold tnum text-[var(--text)] mt-1">
              {formatCurrency(fin.totalNetWorth, settings.currency)}
            </p>
            <p className="text-xs text-[var(--text-soft)] mt-2">
              Personal {formatCurrency(fin.personalNetWorth, settings.currency)} · Business {formatCurrency(fin.businessValue, settings.currency)}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 lg:gap-8 text-right">
            <div>
              <p className="text-[0.65rem] uppercase tracking-wider text-[var(--text-faint)]">Assets</p>
              <p className="font-display text-lg font-semibold tnum">{formatCurrency(fin.personalAssets + fin.businessAssets, settings.currency)}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wider text-[var(--text-faint)]">Liabilities</p>
              <p className="font-display text-lg font-semibold tnum">{formatCurrency(fin.personalLiab + fin.businessLiab, settings.currency)}</p>
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-wider text-[var(--text-faint)]">This month saved</p>
              <p className="font-display text-lg font-semibold tnum text-[var(--color-success)]">{formatCurrency(savings, settings.currency)}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Net Worth" value={fin.totalNetWorth} icon={Scale} tone="heritage" sub="Personal + Business" />
        <StatCard label="Personal Net Worth" value={fin.personalNetWorth} icon={Wallet} tone="light" sub="Assets minus liabilities" />
        <StatCard label="Business Value" value={fin.businessValue} icon={Landmark} tone="burgundy" sub={`${db.businesses.length} ventures`} />
        <StatCard label="Available Cash" value={fin.availableCash} icon={PiggyBank} tone="gold" sub="Across personal accounts" />
      </div>

      {/* overview stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Income (period)', value: fin.income, icon: TrendingUp },
          { label: 'Expenses (period)', value: fin.expense, icon: Receipt },
          { label: 'Business Revenue', value: fin.bIncome, icon: Sparkles },
          { label: 'Business Profit', value: fin.bIncome - fin.bExpense, icon: Scale },
          { label: 'Receivables', value: fin.receivables, icon: ArrowRight },
          { label: 'Payables', value: fin.payables, icon: ArrowRight },
          { label: 'Savings Rate', value: null, text: `${Math.round(fin.savingsRate * 100)}%`, icon: PiggyBank },
          { label: 'Monthly Savings', value: savings, icon: Target },
        ].map((s, i) => (
          <Card key={i} className="p-3.5">
            <div className="flex items-center gap-2 text-[var(--text-faint)] mb-1.5">
              <s.icon size={14} />
              <p className="text-[0.65rem] font-semibold uppercase tracking-wider truncate">{s.label}</p>
            </div>
            <p className="font-display text-lg font-semibold tnum text-[var(--text)]">
              {s.text || formatCurrency(s.value, settings.currency)}
            </p>
          </Card>
        ))}
      </div>

      {/* charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <ChartCard title="Wealth Growth" subtitle="Net worth trajectory" className="xl:col-span-2" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={wealthData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="wealthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.heritage} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={colors.heritage} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={56} />
              <Tooltip
                contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }}
                formatter={(v) => formatCurrency(v, settings.currency)}
              />
              <Area type="monotone" dataKey="value" stroke={colors.heritage} strokeWidth={2.2} fill="url(#wealthFill)" name="Net Worth" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Personal vs Business" subtitle="Net worth composition" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={scopeData} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={3} strokeWidth={0}>
                <Cell fill={colors.heritage} />
                <Cell fill={colors.burgundy} />
              </Pie>
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: colors.text }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* charts row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <ChartCard title="Income vs Expenses" subtitle="Personal cash flow" className="xl:col-span-2" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incomeExpenseData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barGap={3}>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={52} />
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} cursor={{ fill: 'rgba(197,161,91,0.08)' }} formatter={(v) => formatCurrency(v, settings.currency)} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: colors.text }}>{v}</span>} />
              <Bar dataKey="Income" fill={colors.heritageSoft} radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="Expenses" fill={colors.burgundySoft} radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className="p-5 flex flex-col">
          <h3 className="font-display text-lg font-semibold mb-3">Expense Breakdown</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2} strokeWidth={0}>
                  {expenseBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1.5 mt-2">
            {expenseBreakdown.map((e, i) => (
              <li key={e.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[var(--text-soft)]">
                  <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  {e.name}
                </span>
                <span className="tnum font-medium text-[var(--text)]">{Math.round((e.value / expenseTotal) * 100)}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* recent transactions */}
        <Card className="lg:col-span-1">
          <CardHeader
            title="Recent Activity"
            subtitle="Latest entries across all accounts"
            action={<Link to="/personal/expenses" className="text-xs font-semibold text-[var(--color-gold)] hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>}
          />
          <div className="px-4 pb-3">
            {recent.length === 0 && <EmptyState title="No transactions" message="Try a wider date range." />}
            {recent.map((t) => <TransactionItem key={t.id} txn={t} showScope businessName={fin.businessById[t.businessId]?.name} />)}
          </div>
        </Card>

        {/* goals */}
        <Card>
          <CardHeader
            title="Goal Progress"
            subtitle="Savings milestones"
            action={<Link to="/savings" className="text-xs font-semibold text-[var(--color-gold)] hover:underline flex items-center gap-1">All goals <ArrowRight size={12} /></Link>}
          />
          <div className="px-5 pb-4 space-y-4">
            {topGoals.map((g) => {
              const pct = Math.min(100, (g.current / g.target) * 100)
              return (
                <div key={g.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-[var(--text)] truncate pr-2">{g.name}</span>
                    <span className="tnum text-[var(--text-faint)] shrink-0">{Math.round(pct)}%</span>
                  </div>
                  <ProgressBar value={g.current} max={g.target} tone={g.color === '#c5a15b' ? 'gold' : 'heritage'} />
                  <p className="text-[0.68rem] text-[var(--text-faint)] mt-0.5 tnum">
                    {formatCurrency(g.current, settings.currency)} of {formatCurrency(g.target, settings.currency)}
                  </p>
                </div>
              )
            })}
          </div>
        </Card>

        {/* alerts + highlights */}
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Smart Alerts"
              subtitle="Needs your attention"
              action={<Link to="/alerts" className="text-xs font-semibold text-[var(--color-gold)] hover:underline flex items-center gap-1">All <ArrowRight size={12} /></Link>}
            />
            <div className="px-4 pb-3 space-y-1">
              {alerts.length === 0 && <p className="text-sm text-[var(--text-soft)] px-1 py-2">You're all caught up.</p>}
              {alerts.map((a) => (
                <Link key={a.id} to={a.link} className="flex gap-3 p-2.5 rounded-xl hover:bg-[var(--surface-2)] transition-colors">
                  <BellRing size={15} className="text-[var(--color-burgundy)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text)]">{a.title}</p>
                    <p className="text-[0.7rem] text-[var(--text-soft)] truncate">{a.message}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-lg font-semibold mb-3">Financial Highlights</h3>
            <ul className="space-y-2.5">
              {highlights.map((h, i) => (
                <li key={i} className="flex gap-2.5 text-xs text-[var(--text-soft)]">
                  <Badge tone={h.tone}>•</Badge>
                  <span>{h.text}</span>
                </li>
              ))}
            </ul>
            <div className="divider-gold my-4" />
            <p className="text-[0.7rem] text-[var(--text-faint)] leading-relaxed">
              Figures combine personal and business books. Business drawings are treated as personal income.
              All data is demo content stored locally in your browser.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}


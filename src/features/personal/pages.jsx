import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Wallet, TrendingUp, TrendingDown, Landmark, Smartphone, Banknote, CreditCard } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { useChartColors, compactCurrency } from '../../components/charts/chartTheme'
import { TransactionItem } from '../../components/common/TransactionItem'
import { ProgressBar } from '../../components/common/Progress'
import { Money } from '../../components/common/Money'
import { Badge } from '../../components/common/Badge'
import { TransactionLedger } from '../../components/finance/TransactionLedger'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency, formatDate } from '../../utils/format'
import { sum, thisMonth, byMonth } from '../../utils/calc'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { cn } from '../../utils/cn'

const typeIcons = { bank: Landmark, cash: Banknote, wallet: Smartphone, card: CreditCard }

/* ---------------- Personal Overview ---------------- */
export function PersonalOverview() {
  const { db, settings } = useStore()
  const fin = useFinance()
  const colors = useChartColors()
  const p = fin.personalTxns
  const m = thisMonth(p, (t) => t.date)
  const mIncome = sum(m.filter((t) => t.type === 'income'), (t) => t.amount)
  const mExpense = sum(m.filter((t) => t.type === 'expense'), (t) => t.amount)
  const recent = p.slice(0, 8)

  const monthly = byMonth(p, (t) => t.date, (t) => (t.type === 'income' ? t.amount : -t.amount))

  const budgetUsage = db.budgets.map((b) => {
    const spent = sum(
      thisMonth(p.filter((t) => t.type === 'expense' && t.category === b.category), (t) => t.date),
      (t) => t.amount
    )
    return { ...b, spent, pct: Math.min(100, (spent / b.monthlyLimit) * 100) }
  }).filter((b) => b.spent > 0 || b.pct > 50).slice(0, 6)

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Personal Finance"
        title="Personal Overview"
        subtitle="Your household books — income, expenses, accounts and budgets in one view."
        actions={<Link to="/personal/expenses" className="btn btn-primary"><TrendingDown size={15} /> Add expense</Link>}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Personal Net Worth" value={fin.personalNetWorth} icon={Wallet} tone="heritage" />
        <StatCard label="Available Balance" value={fin.availableCash} icon={Landmark} tone="gold" sub="All personal accounts" />
        <StatCard label="Income — this month" value={mIncome} icon={TrendingUp} tone="light" sub={formatDate(new Date(), 'MMMM yyyy')} />
        <StatCard label="Expenses — this month" value={mExpense} icon={TrendingDown} tone="burgundy" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <ChartCard title="Monthly Net Position" subtitle="Income minus expenses, last 6 months" className="xl:col-span-2" height={250}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={52} />
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} cursor={{ fill: 'rgba(197,161,91,0.08)' }} />
              <Bar dataKey="value" fill={colors.heritage} radius={[4, 4, 0, 0]} maxBarSize={26} name="Net" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <Card className="p-5">
          <h3 className="font-display text-lg font-semibold mb-1">Savings Snapshot</h3>
          <p className="text-xs text-[var(--text-faint)] mb-4">This month</p>
          <p className="font-display text-3xl font-bold tnum text-[var(--text)]">{formatCurrency(mIncome - mExpense, settings.currency)}</p>
          <p className="text-xs text-[var(--text-soft)] mt-1">
            Savings rate <span className="font-semibold text-[var(--color-success)]">{mIncome > 0 ? Math.round(((mIncome - mExpense) / mIncome) * 100) : 0}%</span>
          </p>
          <div className="divider-gold my-4" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-faint)] mb-3">Budget watch</h4>
          <div className="space-y-3">
            {budgetUsage.length === 0 && <p className="text-sm text-[var(--text-soft)]">No active budgets exceeded 50%.</p>}
            {budgetUsage.map((b) => (
              <div key={b.id}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-soft)]">{b.category}</span>
                  <span className={cn('tnum font-semibold', b.pct >= 90 ? 'text-[var(--color-danger)]' : b.pct >= 70 ? 'text-[var(--color-warning)]' : 'text-[var(--text)]')}>
                    {Math.round(b.pct)}%
                  </span>
                </div>
                <ProgressBar value={b.spent} max={b.monthlyLimit} tone={b.pct >= 90 ? 'burgundy' : 'heritage'} />
              </div>
            ))}
          </div>
          <Link to="/personal/budgets" className="btn btn-outline btn-sm w-full mt-4">Manage budgets</Link>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Recent Personal Activity" action={<Link to="/personal/expenses" className="text-xs font-semibold text-[var(--color-gold)] hover:underline">All entries</Link>} />
          <div className="px-5 pb-3">
            {recent.length === 0 && <p className="text-sm text-[var(--text-soft)] py-4">No personal transactions yet.</p>}
            {recent.map((t) => <TransactionItem key={t.id} txn={t} />)}
          </div>
        </Card>
        <Card>
          <CardHeader title="Accounts at a Glance" action={<Link to="/personal/accounts" className="text-xs font-semibold text-[var(--color-gold)] hover:underline">Details</Link>} />
          <div className="px-5 pb-4 space-y-3">
            {db.accounts.filter((a) => a.scope === 'personal').map((a) => {
              const Icon = typeIcons[a.type] || Landmark
              return (
                <div key={a.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${a.color}18`, color: a.color }}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{a.name}</p>
                    <p className="text-[0.7rem] text-[var(--text-faint)]">{a.accountNo}</p>
                  </div>
                  <Money value={a.balance} className="font-semibold" />
                </div>
              )
            })}
            <div className="divider-gold" />
            <div className="flex justify-between text-sm">
              <span className="font-semibold">Total liquid</span>
              <Money value={fin.availableCash} className="font-bold" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ---------------- Income ---------------- */
export function IncomePage() {
  return (
    <div className="fade-up">
      <PageHeader eyebrow="Personal Finance" title="Income Management" subtitle="Salary, business drawings, interest and other income streams." />
      <TransactionLedger mode="income" scope="personal" />
    </div>
  )
}

/* ---------------- Expenses ---------------- */
export function ExpensesPage() {
  return (
    <div className="fade-up">
      <PageHeader eyebrow="Personal Finance" title="Expense Management" subtitle="Every household outflow, searchable and categorised." />
      <TransactionLedger mode="expense" scope="personal" />
    </div>
  )
}

/* ---------------- Accounts ---------------- */
export function AccountsPage() {
  const { db, toast } = useStore()
  const accounts = db.accounts.filter((a) => a.scope === 'personal')
  const total = sum(accounts, (a) => a.balance)
  const typeIconsMap = { bank: Landmark, cash: Banknote, wallet: Smartphone, card: CreditCard }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Personal Finance"
        title="Accounts & Wallets"
        subtitle="All personal cash, bank and wallet balances."
        actions={<button className="btn btn-outline" onClick={() => toast('Account linking is a backend feature — demo accounts are fixed.', 'info')}>Link account</button>}
      />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Balance" value={total} icon={Wallet} tone="heritage" sub={`${accounts.length} accounts`} />
        {accounts.map((a) => {
          const Icon = typeIconsMap[a.type] || Landmark
          return (
            <Card key={a.id} className="p-4 card-hover">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${a.color}1c`, color: a.color }}>
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{a.name}</p>
                  <p className="text-[0.65rem] text-[var(--text-faint)]">{a.accountNo}</p>
                </div>
              </div>
              <Money value={a.balance} className="text-lg font-bold" />
              <Badge tone="sand" className="mt-2 capitalize">{a.type}</Badge>
            </Card>
          )
        })}
      </div>
      <Card>
        <CardHeader title="Account Activity" subtitle="Recent ledger entries touching your accounts" />
        <div className="px-5 pb-3">
          {db.transactions.filter((t) => t.scope === 'personal' && accounts.some((a) => a.id === t.accountId)).slice(0, 10)
            .map((t) => <TransactionItem key={t.id} txn={t} />)}
        </div>
      </Card>
    </div>
  )
}

/* ---------------- Budgets ---------------- */
export function BudgetsPage() {
  const { db, updateItem, toast } = useStore()
  const { personalTxns } = useFinance()
  const m = thisMonth(personalTxns, (t) => t.date)
  const [editing, setEditing] = useState(null)
  const [limit, setLimit] = useState('')

  const rows = db.budgets.map((b) => {
    const spent = sum(m.filter((t) => t.type === 'expense' && t.category === b.category), (t) => t.amount)
    const pct = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0
    return { ...b, spent, pct, remaining: b.monthlyLimit - spent }
  })

  const saveLimit = () => {
    const v = Number(limit)
    if (!v || v <= 0) return
    updateItem('budgets', editing.id, { monthlyLimit: v })
    toast('Budget limit updated')
    setEditing(null); setLimit('')
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader eyebrow="Personal Finance" title="Budget Management" subtitle="Monthly category budgets and live utilisation." />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {rows.map((b) => (
          <Card key={b.id} className="p-5 card-hover">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-display text-lg font-semibold">{b.category}</h3>
                <p className="text-xs text-[var(--text-faint)]">Monthly budget</p>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(b); setLimit(String(b.monthlyLimit)) }}>Edit</button>
            </div>
            <p className="font-display text-2xl font-bold tnum">
              {formatCurrency(b.spent, db.settings.currency)}
              <span className="text-sm font-normal text-[var(--text-faint)]"> / {formatCurrency(b.monthlyLimit, db.settings.currency)}</span>
            </p>
            <ProgressBar value={b.spent} max={b.monthlyLimit} tone={b.pct >= 90 ? 'burgundy' : b.pct >= 70 ? 'gold' : 'heritage'} className="mt-3" showLabel />
            <p className={cn('text-xs mt-2 font-medium', b.remaining < 0 ? 'text-[var(--color-danger)]' : 'text-[var(--text-soft)]')}>
              {b.remaining < 0 ? `Over budget by ${formatCurrency(-b.remaining, db.settings.currency)}` : `${formatCurrency(b.remaining, db.settings.currency)} remaining`}
            </p>
          </Card>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setEditing(null)} />
          <Card className="relative w-full max-w-sm p-5">
            <h3 className="font-display text-xl font-semibold mb-1">Edit Budget</h3>
            <p className="text-sm text-[var(--text-soft)] mb-4">{editing.category} — monthly limit</p>
            <label className="label">Monthly limit</label>
            <input className="input" type="number" min="1" value={limit} onChange={(e) => setLimit(e.target.value)} autoFocus />
            <div className="flex justify-end gap-2 mt-4">
              <button className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveLimit}>Save</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

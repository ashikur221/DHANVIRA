import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, ArrowRight, Building2, MapPin, FileBarChart } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from 'recharts'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { useChartColors, compactCurrency } from '../../components/charts/chartTheme'
import { TransactionLedger } from '../../components/finance/TransactionLedger'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Badge, StatusBadge } from '../../components/common/Badge'
import { EmptyState } from '../../components/common/EmptyState'
import { Money } from '../../components/common/Money'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency, formatDate } from '../../utils/format'
import { sum, byMonth, thisMonth } from '../../utils/calc'
import { cn } from '../../utils/cn'

/* ---------------- Business Overview ---------------- */
export function BusinessOverview() {
  const { db, settings } = useStore()
  const fin = useFinance()
  const colors = useChartColors()

  const perBusiness = db.businesses.map((b) => {
    const tx = fin.businessTxns.filter((t) => t.businessId === b.id)
    const m = thisMonth(tx, (t) => t.date)
    const inc = sum(m.filter((t) => t.type === 'income'), (t) => t.amount)
    const exp = sum(m.filter((t) => t.type === 'expense'), (t) => t.amount)
    const assets = sum(fin.assets.filter((a) => a.businessId === b.id), (a) => a.value)
    const liab = sum(fin.liabilities.filter((l) => l.businessId === b.id), (l) => l.value)
    return { ...b, revenue: inc, profit: inc - exp, value: assets - liab, expense: exp }
  })

  const revenueData = byMonth(fin.businessTxns.filter((t) => t.type === 'income'), (t) => t.date, (t) => t.amount)
  const expenseData = byMonth(fin.businessTxns.filter((t) => t.type === 'expense'), (t) => t.date, (t) => t.amount)
  const combo = revenueData.map((r, i) => ({ name: r.name, Revenue: r.value, Expenses: expenseData[i].value }))

  const catSpend = {}
  fin.businessTxns.filter((t) => t.type === 'expense').forEach((t) => {
    catSpend[t.category] = (catSpend[t.category] || 0) + t.amount
  })
  const catData = Object.entries(catSpend).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, value]) => ({ name, value }))
  const CAT_COLORS = ['#123d32', '#6e2635', '#c5a15b', '#3d5a80', '#9a6b1f']

  const recentBiz = fin.businessTxns.slice(0, 6)

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Business Finance"
        title="Business Overview"
        subtitle="Consolidated performance across all ventures."
        actions={<Link to="/business/businesses" className="btn btn-primary"><Plus size={15} /> Manage businesses</Link>}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Business Value" value={fin.businessValue} icon={Building2} tone="burgundy" />
        <StatCard label="Revenue — this month" value={fin.mBIncome} icon={FileBarChart} tone="heritage" />
        <StatCard label="Profit — this month" value={fin.businessProfit} icon={ArrowRight} tone="gold" />
        <StatCard label="Net Receivables" value={fin.receivables - fin.payables} icon={Building2} tone="light" sub={`Receivable ${formatCurrency(fin.receivables, settings.currency)} in · Payable ${formatCurrency(fin.payables, settings.currency)} out`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {perBusiness.map((b) => (
          <Card key={b.id} hover className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold" style={{ background: b.color }}>
                  {b.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold leading-tight">{b.name}</h3>
                  <p className="text-[0.7rem] text-[var(--text-faint)] flex items-center gap-1"><MapPin size={10} /> {b.city}</p>
                </div>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-center mt-4">
              {[
                ['Revenue', b.revenue], ['Profit', b.profit], ['Value', b.value],
              ].map(([l, v]) => (
                <div key={l} className="bg-[var(--surface-2)] rounded-lg py-2 px-1">
                  <p className="text-[0.62rem] uppercase tracking-wider text-[var(--text-faint)]">{l}</p>
                  <p className="font-display text-sm font-semibold tnum truncate">{formatCurrency(v, settings.currency)}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <ChartCard title="Revenue vs Expenses" subtitle="All ventures, last 6 months" className="xl:col-span-2" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={combo} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barGap={3}>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={52} />
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} cursor={{ fill: 'rgba(197,161,91,0.08)' }} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: colors.text }}>{v}</span>} />
              <Bar dataKey="Revenue" fill={colors.heritageSoft} radius={[4, 4, 0, 0]} maxBarSize={20} />
              <Bar dataKey="Expenses" fill={colors.burgundySoft} radius={[4, 4, 0, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Expense Categories" subtitle="Business spend mix" height={260}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="78%" paddingAngle={3} strokeWidth={0}>
                {catData.map((_, i) => <Cell key={i} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: colors.text }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <Card>
        <CardHeader title="Recent Business Entries" action={<Link to="/business/reports" className="text-xs font-semibold text-[var(--color-gold)] hover:underline flex items-center gap-1">Reports <ArrowRight size={12} /></Link>} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Description</th><th>Business</th><th>Category</th><th className="text-right">Amount</th></tr></thead>
            <tbody>
              {recentBiz.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap text-[var(--text-soft)]">{formatDate(t.date)}</td>
                  <td className="font-medium max-w-[280px] truncate">{t.description}</td>
                  <td><Badge tone="burgundy">{db.businesses.find((b) => b.id === t.businessId)?.name || '—'}</Badge></td>
                  <td className="text-[var(--text-soft)]">{t.category}</td>
                  <td className="text-right"><Money value={t.type === 'income' ? t.amount : -t.amount} sign className="font-semibold" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

/* ---------------- Businesses CRUD ---------------- */
export function BusinessesPage() {
  const { db, settings, addItem, updateItem, removeItem, toast } = useStore()
  const fin = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [f, setF] = useState({ name: '', tagline: '', type: '', city: '', gstin: '', since: '' })

  const openNew = () => { setEditing(null); setF({ name: '', tagline: '', type: '', city: '', gstin: '', since: new Date().getFullYear().toString() }); setFormOpen(true) }
  const openEdit = (b) => { setEditing(b); setF({ name: b.name, tagline: b.tagline || '', type: b.type || '', city: b.city || '', gstin: b.gstin || '', since: b.since || '' }); setFormOpen(true) }

  const save = () => {
    if (!f.name.trim()) { toast('Business name is required', 'error'); return }
    const payload = { ...f, owner: 'Ashikur Rahman', status: 'active', color: editing?.color || '#123d32' }
    if (editing) updateItem('businesses', editing.id, payload)
    else addItem('businesses', payload)
    toast(editing ? 'Business updated' : 'Business added')
    setFormOpen(false)
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Business Finance"
        title="Business Management"
        subtitle="Your ventures, their books and valuations."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={15} /> Add business</button>}
      />
      {db.businesses.length === 0 && <EmptyState title="No businesses" message="Add your first venture to begin tracking." />}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.businesses.map((b) => {
          const tx = fin.businessTxns.filter((t) => t.businessId === b.id)
          const assets = sum(fin.assets.filter((a) => a.businessId === b.id), (a) => a.value)
          const liab = sum(fin.liabilities.filter((l) => l.businessId === b.id), (l) => l.value)
          return (
            <Card key={b.id} className="p-5 card-hover">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-display text-lg font-bold" style={{ background: b.color }}>
                    {b.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{b.name}</h3>
                    <p className="text-xs text-[var(--text-faint)]">{b.type} · est. {b.since}</p>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <p className="text-sm text-[var(--text-soft)] mt-3">{b.tagline}</p>
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                {[
                  ['Entries', tx.length],
                  ['Net value', assets - liab],
                  ['BIN', b.gstin || '—'],
                ].map(([l, v]) => (
                  <div key={l} className="bg-[var(--surface-2)] rounded-lg py-2 px-1">
                    <p className="text-[0.62rem] uppercase tracking-wider text-[var(--text-faint)]">{l}</p>
                    <p className="text-xs font-semibold tnum truncate">{typeof v === 'number' && l === 'Net value' ? formatCurrency(v, settings.currency) : v}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <Link to={`/business/sales`} className="btn btn-outline btn-sm flex-1">View books</Link>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(b)} aria-label="Edit"><Pencil size={14} /></button>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(b)} aria-label="Delete"><Trash2 size={14} /></button>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Business' : 'Add Business'} footer={
        <><button className="btn btn-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>
      }>
        <div className="space-y-3">
          <FormField label="Business name" required><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Sharma Textiles" /></FormField>
          <FormField label="Tagline"><TextInput value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Type"><TextInput value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} placeholder="Retail / Wholesale…" /></FormField>
            <FormField label="City"><TextInput value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="BIN / Tax ID"><TextInput value={f.gstin} onChange={(e) => setF({ ...f, gstin: e.target.value })} /></FormField>
            <FormField label="Since"><TextInput value={f.since} onChange={(e) => setF({ ...f, since: e.target.value })} placeholder="2016" /></FormField>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} danger
        onConfirm={() => { removeItem('businesses', deleting.id); toast('Business removed', 'info') }}
        title="Delete business?" message={`Remove "${deleting?.name}" from the demo? Its transactions will remain but become unassigned.`} />
    </div>
  )
}

/* ---------------- Sales & Purchases ---------------- */
export function SalesPage() {
  return (
    <div className="fade-up space-y-5">
      <PageHeader eyebrow="Business Finance" title="Sales & Revenue" subtitle="Income-side entries across all businesses." />
      <TransactionLedger mode="income" scope="business" />
    </div>
  )
}

export function PurchasesPage() {
  return (
    <div className="fade-up space-y-5">
      <PageHeader eyebrow="Business Finance" title="Purchases & Expenses" subtitle="Inventory, salaries, logistics and other business outflows." />
      <TransactionLedger mode="expense" scope="business" />
    </div>
  )
}

/* ---------------- Business Reports ---------------- */
export function BusinessReportsPage() {
  const { db } = useStore()
  const fin = useFinance()
  const [monthOffset, setMonthOffset] = useState(0)

  const bounds = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - monthOffset)
    const from = new Date(d.getFullYear(), d.getMonth(), 1)
    const to = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), label: formatDate(from, 'MMMM yyyy') }
  }, [monthOffset])

  const inMonth = (t) => t.date >= bounds.from && t.date <= bounds.to
  const bTx = fin.businessTxns.filter(inMonth)
  const income = sum(bTx.filter((t) => t.type === 'income'), (t) => t.amount)
  const expense = sum(bTx.filter((t) => t.type === 'expense'), (t) => t.amount)

  const exportCSV = () => {
    const rows = [['Date', 'Description', 'Business', 'Category', 'Type', 'Amount']]
      .concat(bTx.map((t) => [t.date, `"${t.description}"`, db.businesses.find((b) => b.id === t.businessId)?.name || '', t.category, t.type, t.amount]))
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `dhanvira-business-${bounds.label.replace(' ', '-')}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Business Finance"
        title="Business Reports"
        subtitle="Profit & loss, revenue and expense statements per period."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setMonthOffset((m) => Math.min(m + 1, 11))}>← Prev</button>
            <span className="text-sm font-semibold px-2">{bounds.label}</span>
            <button className="btn btn-outline" onClick={() => setMonthOffset((m) => Math.max(m - 1, 0))} disabled={monthOffset === 0}>Next →</button>
            <button className="btn btn-primary" onClick={exportCSV}><FileBarChart size={15} /> Export CSV</button>
          </>
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Revenue" value={income} icon={FileBarChart} tone="heritage" />
        <StatCard label="Expenses" value={expense} icon={Building2} tone="burgundy" />
        <StatCard label="Net Profit" value={income - expense} icon={ArrowRight} tone="gold" />
        <StatCard label="Margin" value={null} text={income > 0 ? `${Math.round(((income - expense) / income) * 100)}%` : '—'} icon={Building2} tone="light" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card>
          <CardHeader title="Income Statement" subtitle={bounds.label} />
          <table className="table">
            <tbody>
              {[
                ['Revenue', income, 'text-[var(--color-success)]'],
                ['Cost of goods & purchases', -sum(bTx.filter((t) => t.category === 'Inventory Purchase'), (t) => t.amount), ''],
                ['Operating expenses', -sum(bTx.filter((t) => ['Salaries', 'Rent & Utilities', 'Logistics', 'Marketing', 'Miscellaneous'].includes(t.category)), (t) => t.amount), ''],
              ].map(([l, v, cls]) => (
                <tr key={l}>
                  <td className="text-[var(--text-soft)]">{l}</td>
                  <td className={cn('text-right tnum font-medium', cls)}><Money value={v} sign /></td>
                </tr>
              ))}
              <tr className="border-t-2 border-[var(--border)]">
                <td className="font-bold">Net Profit</td>
                <td className={cn('text-right tnum font-bold', income - expense >= 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]')}>
                  <Money value={income - expense} sign />
                </td>
              </tr>
            </tbody>
          </table>
        </Card>
        <Card>
          <CardHeader title="Expense Breakdown" subtitle="By category" />
          <table className="table">
            <thead><tr><th>Category</th><th className="text-right">Amount</th><th className="text-right">Share</th></tr></thead>
            <tbody>
              {Object.entries(catSpendSafe(bTx)).map(([cat, amt]) => (
                <tr key={cat}>
                  <td>{cat}</td>
                  <td className="text-right tnum"><Money value={amt} /></td>
                  <td className="text-right tnum text-[var(--text-faint)]">{expense > 0 ? Math.round((amt / expense) * 100) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <p className="text-[0.7rem] text-[var(--text-faint)]">Demo report — excludes tax adjustments, depreciation and opening/closing balances pending backend accounting engine.</p>
    </div>
  )
}

function catSpendSafe(tx) {
  const map = {}
  tx.filter((t) => t.type === 'expense').forEach((t) => { map[t.category] = (map[t.category] || 0) + t.amount })
  return Object.fromEntries(Object.entries(map).sort((a, b) => b[1] - a[1]))
}

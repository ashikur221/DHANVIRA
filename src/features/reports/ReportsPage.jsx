import { useMemo, useState } from 'react'
import { Download, Printer, TrendingUp as TrendingIcon, TrendingDown as ExpIcon, PiggyBank as SaveIcon, Building2 as BizIcon } from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { useChartColors, compactCurrency } from '../../components/charts/chartTheme'
import { CategoryBadge, Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency } from '../../utils/format'
import { sum } from '../../utils/calc'
import { cn } from '../../utils/cn'

const REPORTS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
  { key: 'income', label: 'Income Statement' },
  { key: 'expense', label: 'Expense Statement' },
  { key: 'pnl', label: 'Profit & Loss' },
  { key: 'cashflow', label: 'Cash Flow' },
  { key: 'balancesheet', label: 'Balance Sheet' },
  { key: 'networth', label: 'Net Worth' },
  { key: 'assets', label: 'Asset Report' },
  { key: 'liabilities', label: 'Liability Report' },
]

export function ReportsPage() {
  const { db, settings } = useStore()
  const fin = useFinance()
  const colors = useChartColors()
  const [report, setReport] = useState('monthly')
  const [period, setPeriod] = useState('6m')

  const months = { '1m': 1, '3m': 3, '6m': 6, '12m': 12 }[period]
  const cutoff = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - (months - 1))
    d.setDate(1)
    return d
  }, [months])
  const inView = (t) => new Date(t.date) >= cutoff

  const scoped = fin.transactions.filter(inView)
  const pScoped = scoped.filter((t) => t.scope === 'personal')
  const bScoped = scoped.filter((t) => t.scope === 'business')
  const inc = sum(pScoped.filter((t) => t.type === 'income'), (t) => t.amount)
  const exp = sum(pScoped.filter((t) => t.type === 'expense'), (t) => t.amount)
  const binc = sum(bScoped.filter((t) => t.type === 'income'), (t) => t.amount)
  const bexp = sum(bScoped.filter((t) => t.type === 'expense'), (t) => t.amount)

  const seriesData = useMemo(() => {
    const incS = monthlySeries(pScoped.filter((t) => t.type === 'income'), months)
    const expS = monthlySeries(pScoped.filter((t) => t.type === 'expense'), months)
    return incS.map((x, i) => ({ name: x.name, Income: x.value, Expenses: expS[i].value, 'Business revenue': 0 }))
  }, [pScoped, months])

  const catMap = {}
  pScoped.filter((t) => t.type === 'expense').forEach((t) => { catMap[t.category] = (catMap[t.category] || 0) + t.amount })
  const catRows = Object.entries(catMap).sort((a, b) => b[1] - a[1])

  const exportCSV = () => {
    const header = ['Date', 'Description', 'Scope', 'Category', 'Type', 'Amount']
    const rows = scoped.map((t) => [t.date, `"${t.description}"`, t.scope, t.category, t.type, t.amount])
    const blob = new Blob([[header.join(','), ...rows.map((r) => r.join(','))].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `dhanvira-report-${report}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const flowData = useMemo(() =>
    fin.series.cashflow.slice(-months).map((p) => ({ name: p.name, 'Net cash flow': p.value })),
  [fin.series.cashflow, months])

  const netWorthSeries = fin.series.wealth.slice(-months)

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Analytics"
        title="Reports & Analytics"
        subtitle="Financial statements and period reports, exportable as CSV."
        actions={
          <>
            <div className="flex gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-lg p-1">
              {Object.entries({ '1m': '1M', '3m': '3M', '6m': '6M', '12m': '12M' }).map(([k, l]) => (
                <button key={k} onClick={() => setPeriod(k)}
                  className={cn('px-2.5 py-1 text-[0.7rem] font-semibold rounded-md', period === k ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)]')}>
                  {l}
                </button>
              ))}
            </div>
            <button className="btn btn-outline" onClick={() => window.print()}><Printer size={15} /> Print</button>
            <button className="btn btn-primary" onClick={exportCSV}><Download size={15} /> CSV</button>
          </>
        }
      />

      {/* report selector */}
      <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1 no-print">
        {REPORTS.map((r) => (
          <button key={r.key} onClick={() => setReport(r.key)}
            className={cn('btn btn-sm whitespace-nowrap', report === r.key ? 'btn-primary' : 'btn-outline')}>
            {r.label}
          </button>
        ))}
      </div>

      {/* summary cards always visible */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Income" value={inc} icon={TrendingIcon} tone="heritage" />
        <StatCard label="Expenses" value={exp} icon={ExpIcon} tone="burgundy" />
        <StatCard label="Net Savings" value={inc - exp} icon={SaveIcon} tone="gold" />
        <StatCard label="Business Net" value={binc - bexp} icon={BizIcon} tone="light" />
      </div>

      {['daily', 'weekly', 'monthly', 'yearly', 'income', 'cashflow', 'networth'].includes(report) && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <ChartCard title="Income vs Expenses" subtitle="Personal · selected period" height={260}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={seriesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }} barGap={3}>
                <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={52} />
                <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} cursor={{ fill: 'rgba(197,161,91,0.08)' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: colors.text }}>{v}</span>} />
                <Bar dataKey="Income" fill={colors.heritageSoft} radius={[4, 4, 0, 0]} maxBarSize={20} />
                <Bar dataKey="Expenses" fill={colors.burgundySoft} radius={[4, 4, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Cash Flow" subtitle="Net money movement" height={260}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={flowData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={52} />
                <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
                <Line type="monotone" dataKey="Net cash flow" stroke={colors.gold} strokeWidth={2.2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {report === 'networth' && (
        <ChartCard title="Net Worth Report" subtitle="Personal + business equity" height={280}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={netWorthSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={56} />
              <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
              <Line type="monotone" dataKey="value" stroke={colors.heritage} strokeWidth={2.4} dot={{ r: 3 }} name="Net Worth" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* statements */}
      {['income', 'expense', 'pnl', 'balancesheet', 'assets', 'liabilities'].includes(report) && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {report === 'income' && <StatementCard title="Income Statement" rows={[
            ['Personal income', inc], ['Business revenue', binc],
          ]} />}
          {report === 'expense' && <StatementCard title="Expense Statement" rows={catRows.slice(0, 12).map(([c, v]) => [c, v])} />}
          {report === 'pnl' && <StatementCard title="Profit & Loss" rows={[
            ['Total income (personal + business)', inc + binc],
            ['Total expenses (personal + business)', exp + bexp],
            ['Net surplus', inc + binc - exp - bexp],
          ]} highlightLast />}
          {report === 'balancesheet' && <StatementCard title="Balance Sheet (summary)" rows={[
            ['Total assets', fin.personalAssets + fin.businessAssets],
            ['Total liabilities', fin.personalLiab + fin.businessLiab],
            ['Net worth', fin.totalNetWorth],
          ]} highlightLast />}
          {report === 'assets' && <AssetLiabTable items={db.assets} kind="asset" />}
          {report === 'liabilities' && <AssetLiabTable items={db.liabilities} kind="liability" />}
        </div>
      )}

      {/* transaction detail table for period reports */}
      {['daily', 'weekly', 'monthly', 'yearly', 'income', 'expense', 'cashflow'].includes(report) && (
        <Card>
          <CardHeader title="Transactions in period" subtitle={`${scoped.length} entries`} />
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th>Description</th><th>Scope</th><th>Category</th><th className="text-right">Amount</th></tr></thead>
              <tbody>
                {scoped.slice(0, 25).map((t) => (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap text-[var(--text-soft)]">{t.date}</td>
                    <td className="max-w-[280px] truncate">{t.description}</td>
                    <td><Badge tone={t.scope === 'business' ? 'burgundy' : 'sand'}>{t.scope}</Badge></td>
                    <td><CategoryBadge category={t.category} /></td>
                    <td className="text-right"><Money value={t.type === 'income' ? t.amount : -t.amount} sign className="font-medium" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

function monthlySeries(items, months) {
  const map = {}
  items.forEach((t) => {
    const k = new Date(t.date).toLocaleString('en', { month: 'short', year: '2-digit' })
    map[k] = (map[k] || 0) + t.amount
  })
  return Object.entries(map).slice(-months).map(([name, value]) => ({ name, value: Math.round(value) }))
}

function StatementCard({ title, rows, highlightLast }) {
  const { settings } = useStore()
  return (
    <Card>
      <CardHeader title={title} />
      <table className="table">
        <tbody>
          {rows.map(([label, value], i) => (
            <tr key={label} className={cn(highlightLast && i === rows.length - 1 && 'border-t-2 border-[var(--border)]')}>
              <td className={cn(i === rows.length - 1 && highlightLast ? 'font-bold' : 'text-[var(--text-soft)]')}>{label}</td>
              <td className={cn('text-right tnum', i === rows.length - 1 && highlightLast ? 'font-bold' : 'font-medium')}>
                {formatCurrency(value, settings.currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function AssetLiabTable({ items, kind }) {
  const { settings } = useStore()
  return (
    <Card>
      <CardHeader title={kind === 'asset' ? 'Asset Report' : 'Liability Report'} subtitle={`${items.length} line items`} />
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Name</th><th>Category</th><th className="text-right">Value</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}{kind === 'asset' && i.estimated ? <Badge tone="amber" className="ml-2">est.</Badge> : null}</td>
                <td className="text-[var(--text-soft)]">{i.category}</td>
                <td className="text-right tnum font-medium">{formatCurrency(i.value, settings.currency)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-[var(--border)]">
              <td className="font-bold" colSpan={2}>Total</td>
              <td className="text-right tnum font-bold">{formatCurrency(sum(items, (i) => i.value), settings.currency)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  )
}


import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Landmark, Scale, PieChart, TrendingUp, BadgeCheck, Clock } from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart as RPie, Pie, Cell,
} from 'recharts'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ChartCard } from '../../components/charts/ChartCard'
import { useChartColors, compactCurrency } from '../../components/charts/chartTheme'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput, SelectInput, TextArea } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { EmptyState } from '../../components/common/EmptyState'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency } from '../../utils/format'
import { sum } from '../../utils/calc'
import { assetCategories, liabilityCategories } from '../../data/wealth'
import { cn } from '../../utils/cn'

const ASSET_COLORS = ['#123d32', '#6e2635', '#c5a15b', '#3d5a80', '#9a6b1f', '#55503f']

export function WealthPage() {
  const { db, settings } = useStore()
  const fin = useFinance()
  const colors = useChartColors()
  const [tab, setTab] = useState('overview') // overview | assets | liabilities
  const [form, setForm] = useState(null) // {kind:'asset'|'liability', item?}
  const [deleting, setDeleting] = useState(null)

  const { addItem, updateItem, removeItem, toast } = useStore()

  const personalNet = fin.personalNetWorth
  const businessNet = fin.businessValue
  const alloc = useMemo(() => {
    const map = {}
    db.assets.forEach((a) => { map[a.category] = (map[a.category] || 0) + fin.accountAssetValue(a) })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))
  }, [db.assets, fin])
  const allocTotal = sum(alloc, (a) => a.value)

  const liabBreakdown = useMemo(() => {
    const map = {}
    db.liabilities.forEach((l) => { map[l.category] = (map[l.category] || 0) + l.value })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }))
  }, [db.liabilities])

  const estimatedTotal = sum(db.assets.filter((a) => a.estimated), fin.accountAssetValue)
  const verifiedTotal = sum(db.assets.filter((a) => !a.estimated), fin.accountAssetValue)

  const openForm = (kind, item) => setForm({ kind, item })
  const saveForm = (data) => {
    const kind = form.kind
    const collection = kind === 'asset' ? 'assets' : 'liabilities'
    const payload = {
      ...data, value: Number(data.value) || 0,
      scope: data.scope || 'personal',
      estimated: kind === 'asset' ? !!data.estimated : undefined,
    }
    if (form.item) { updateItem(collection, form.item.id, payload); toast('Record updated') }
    else { addItem(collection, payload); toast(kind === 'asset' ? 'Asset added' : 'Liability added') }
    setForm(null)
  }
  const confirmDelete = () => {
    const collection = deleting.kind === 'asset' ? 'assets' : 'liabilities'
    removeItem(collection, deleting.item.id)
    toast('Record removed', 'info')
    setDeleting(null)
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'assets', label: `Assets (${db.assets.length})` },
    { key: 'liabilities', label: `Liabilities (${db.liabilities.length})` },
  ]

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Wealth Management"
        title="Wealth Management"
        subtitle="Every asset and liability, honestly valued — verified balances vs estimates."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => openForm('liability', null)}><Plus size={15} /> Add liability</button>
            <button className="btn btn-primary" onClick={() => openForm('asset', null)}><Plus size={15} /> Add asset</button>
          </>
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Assets" value={fin.personalAssets + fin.businessAssets} icon={Landmark} tone="heritage" />
        <StatCard label="Total Liabilities" value={fin.personalLiab + fin.businessLiab} icon={Scale} tone="burgundy" />
        <StatCard label="Net Worth" value={fin.totalNetWorth} icon={TrendingUp} tone="gold" />
        <StatCard label="Personal Net Worth" value={personalNet} icon={PieChart} tone="light" sub={`Business equity ${formatCurrency(businessNet, settings.currency)}`} />
      </div>

      <div className="flex gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={cn('px-4 py-2 text-xs font-semibold rounded-lg transition-colors',
              tab === t.key ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)] hover:text-[var(--text)]')}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <ChartCard title="Asset Allocation" subtitle="By category" height={300}>
              <ResponsiveContainer width="100%" height="100%">
                <RPie>
                  <Pie data={alloc} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="80%" paddingAngle={2} strokeWidth={0}>
                    {alloc.map((_, i) => <Cell key={i} fill={ASSET_COLORS[i % ASSET_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} formatter={(v) => <span style={{ color: colors.text }}>{v}</span>} />
                </RPie>
              </ResponsiveContainer>
            </ChartCard>
            <Card className="p-5">
              <h3 className="font-display text-lg font-semibold mb-4">Valuation Confidence</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="flex items-center gap-2 text-[var(--text-soft)]"><BadgeCheck size={14} className="text-[var(--color-success)]" /> Verified balances</span>
                    <span className="tnum font-semibold">{formatCurrency(verifiedTotal, settings.currency)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div className="h-full bg-[var(--color-heritage)] rounded-full" style={{ width: `${(verifiedTotal / allocTotal) * 100}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="flex items-center gap-2 text-[var(--text-soft)]"><Clock size={14} className="text-[var(--color-warning)]" /> Estimated values</span>
                    <span className="tnum font-semibold">{formatCurrency(estimatedTotal, settings.currency)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--surface-2)] overflow-hidden">
                    <div className="h-full bg-[var(--color-gold)] rounded-full" style={{ width: `${(estimatedTotal / allocTotal) * 100}%` }} />
                  </div>
                </div>
              </div>
              <div className="divider-gold my-5" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-faint)] mb-3">Liabilities</h4>
              <ul className="space-y-2">
                {liabBreakdown.map(({ name, value }) => (
                  <li key={name} className="flex justify-between text-sm">
                    <span className="text-[var(--text-soft)]">{name}</span>
                    <span className="tnum font-medium">{formatCurrency(value, settings.currency)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <ChartCard title="Historical Wealth Growth" subtitle="Net worth, last 8 months" height={240}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={fin.series.wealth} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="nwFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={colors.gold} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={colors.gold} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: colors.axis }} axisLine={false} tickLine={false} tickFormatter={(v) => compactCurrency(v, settings.currency)} width={56} />
                <Tooltip contentStyle={{ background: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: 10, fontSize: 12 }} formatter={(v) => formatCurrency(v, settings.currency)} />
                <Area type="monotone" dataKey="value" stroke={colors.gold} strokeWidth={2.2} fill="url(#nwFill)" name="Net Worth" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}

      {tab !== 'overview' && (
        <RecordTable
          kind={tab === 'assets' ? 'asset' : 'liability'}
          items={tab === 'assets' ? db.assets : db.liabilities}
          valueOf={tab === 'assets' ? fin.accountAssetValue : (i) => Number(i.value) || 0}
          onEdit={(item) => openForm(tab === 'assets' ? 'asset' : 'liability', item)}
          onDelete={(item) => setDeleting({ kind: tab === 'assets' ? 'asset' : 'liability', item })}
        />
      )}

      {form && <RecordForm kind={form.kind} item={form.item} onClose={() => setForm(null)} onSubmit={saveForm} />}
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} danger onConfirm={confirmDelete}
        title="Remove record?" message={`Delete "${deleting?.item?.name}"?`} confirmLabel="Delete" />
    </div>
  )
}

function RecordTable({ kind, items, onEdit, onDelete, valueOf = (i) => Number(i.value) || 0 }) {
  const { db, settings } = useStore()
  const isAsset = kind === 'asset'
  const total = sum(items, valueOf)
  return (
    <Card>
      <CardHeader title={isAsset ? 'Assets' : 'Liabilities'} subtitle={`${items.length} records · total ${formatCurrency(total, settings.currency)}`} />
      {items.length === 0 ? <EmptyState title={`No ${kind}s`} message={`Add your first ${kind}.`} /> : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Category</th><th>Scope</th><th>Valuation</th><th className="text-right">Value</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>
                    <p className="font-medium">{i.name}</p>
                    {i.note && <p className="text-[0.7rem] text-[var(--text-faint)]">{i.note}</p>}
                  </td>
                  <td><Badge tone="sand">{i.category}</Badge></td>
                  <td className="text-[var(--text-soft)] capitalize">{i.scope}{i.businessId ? ` · ${db.businesses.find((b) => b.id === i.businessId)?.name || ''}` : ''}</td>
                  <td>
                    {isAsset && i.dynamic
                      ? <Badge tone="blue">Live · Accounts</Badge>
                      : isAsset && i.estimated
                        ? <Badge tone="amber">Estimated</Badge>
                        : <Badge tone="emerald">{isAsset ? 'Verified' : 'Recorded'}</Badge>}
                  </td>
                  <td className="text-right tnum font-semibold"><Money value={valueOf(i)} /></td>
                  <td className="text-right whitespace-nowrap">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onEdit(i)} aria-label="Edit"><Pencil size={14} /></button>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(i)} aria-label="Delete"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function RecordForm({ kind, item, onClose, onSubmit }) {
  const { db } = useStore()
  const isAsset = kind === 'asset'
  const [f, setF] = useState({
    name: item?.name || '', category: item?.category || (isAsset ? assetCategories[0] : liabilityCategories[0]),
    value: item?.value ?? '', scope: item?.scope || 'personal', businessId: item?.businessId || db.businesses[0]?.id || '',
    estimated: item?.estimated ?? false, note: item?.note || '',
  })
  return (
    <Modal open onClose={onClose} title={item ? `Edit ${kind}` : `Add ${kind}`} footer={
      <><button className="btn btn-outline" onClick={onClose}>Cancel</button>
      <button className="btn btn-primary" onClick={() => { if (!f.name.trim() || !f.value) return; onSubmit(f) }}>Save</button></>
    }>
      <div className="space-y-3">
        <FormField label="Name" required><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={isAsset ? 'e.g. Gold jewellery' : 'e.g. Car loan'} /></FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Category">
            <SelectInput value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
              {(isAsset ? assetCategories : liabilityCategories).map((c) => <option key={c}>{c}</option>)}
            </SelectInput>
          </FormField>
          <FormField label="Value" required><TextInput type="number" min="0" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></FormField>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Scope">
            <SelectInput value={f.scope} onChange={(e) => setF({ ...f, scope: e.target.value })}>
              <option value="personal">Personal</option>
              <option value="business">Business</option>
            </SelectInput>
          </FormField>
          {f.scope === 'business' && (
            <FormField label="Business">
              <SelectInput value={f.businessId} onChange={(e) => setF({ ...f, businessId: e.target.value })}>
                {db.businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </SelectInput>
            </FormField>
          )}
        </div>
        {isAsset && (
          <FormField label="Valuation">
            <div className="grid grid-cols-2 gap-2">
              {[['verified', 'Verified balance'], ['estimated', 'Estimated']].map(([v, l]) => (
                <button type="button" key={v}
                  onClick={() => setF({ ...f, estimated: v === 'estimated' })}
                  className={cn('btn btn-sm', (v === 'estimated') === f.estimated ? 'btn-primary' : 'btn-outline')}>
                  {l}
                </button>
              ))}
            </div>
          </FormField>
        )}
        <FormField label="Note"><TextArea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></FormField>
      </div>
    </Modal>
  )
}

import { useState } from 'react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, MapPin, ArrowRight } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput, SelectInput, TextArea } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { SearchInput } from '../../components/common/SearchInput'
import { EmptyState } from '../../components/common/EmptyState'
import { Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { useStore } from '../../context/AppContext'
import { formatDate } from '../../utils/format'
import { partyLedger } from '../../data/bahi'

function PartyForm({ open, onClose, onSubmit, initial, type }) {
  const { db } = useStore()
  const [f, setF] = useState(() => ({
    name: initial?.name || '', phone: initial?.phone || '', city: initial?.city || '',
    since: initial?.since || '', notes: initial?.notes || '', businessId: initial?.businessId || db.businesses[0]?.id || '',
  }))

  const submit = () => {
    if (!f.name.trim()) return
    onSubmit({ ...f, type, since: f.since || new Date().toISOString().slice(0, 10) })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? `Edit ${type}` : `Add ${type}`} footer={
      <><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit}>Save</button></>
    }>
      <div className="space-y-3">
        <FormField label="Name" required><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Phone"><TextInput value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></FormField>
          <FormField label="City"><TextInput value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></FormField>
        </div>
        <FormField label="Business">
          <SelectInput value={f.businessId} onChange={(e) => setF({ ...f, businessId: e.target.value })}>
            {db.businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </SelectInput>
        </FormField>
        <FormField label="Notes"><TextArea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></FormField>
      </div>
    </Modal>
  )
}

function PartyTable({ type, title, subtitle }) {
  const { db, addItem, updateItem, removeItem, toast } = useStore()
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const collection = type === 'customer' ? 'customers' : 'suppliers'
  const parties = db[collection]

  const balanceOf = (p) => {
    // prefer ledger-derived balance; fall back to 0
    const rows = partyLedger(db.ledgerEntries, p.id)
    return rows.length ? rows[rows.length - 1].balance : 0
  }

  const filtered = parties.filter((p) =>
    !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.city || '').toLowerCase().includes(query.toLowerCase())
  )

  const totalDue = parties.reduce((s, p) => s + balanceOf(p), 0)
  const bizName = (id) => db.businesses.find((b) => b.id === id)?.name || '—'

  const save = (data) => {
    if (editing) updateItem(collection, editing.id, data)
    else addItem(collection, data)
    toast(editing ? `${type} updated` : `${type} added`)
  }

  return (
    <div className="space-y-4 fade-up">
      <PageHeader
        eyebrow="Business Finance"
        title={title}
        subtitle={subtitle}
        actions={<button className="btn btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}><Plus size={15} /> Add {type}</button>}
      />
      <div className="grid grid-cols-2 gap-3 max-w-md">
        <StatCard label={type === 'customer' ? 'Total Receivable' : 'Total Payable'} value={Math.abs(totalDue)} icon={ArrowRight} tone={type === 'customer' ? 'heritage' : 'burgundy'} sub={`${parties.length} ${type}s`} />
        <StatCard label="Avg. balance" value={parties.length ? totalDue / parties.length : 0} icon={ArrowRight} tone="gold" />
      </div>

      <Card>
        <div className="p-4 border-b border-[var(--border)]">
          <SearchInput value={query} onChange={setQuery} placeholder={`Search ${type}s…`} className="max-w-sm" />
        </div>
        {filtered.length === 0 ? (
          <EmptyState title={`No ${type}s found`} message="Add one or adjust your search." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Business</th><th>Contact</th><th>Since</th><th className="text-right">{type === 'customer' ? 'Receivable' : 'Payable'}</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const bal = balanceOf(p)
                  const ledger = partyLedger(db.ledgerEntries, p.id)
                  return (
                    <Fragment key={p.id}>
                      <tr className="cursor-pointer" onClick={() => setExpanded(expanded === p.id ? null : p.id)}>
                        <td>
                          <p className="font-medium text-[var(--text)]">{p.name}</p>
                          <p className="text-[0.7rem] text-[var(--text-faint)] flex items-center gap-1"><MapPin size={10} /> {p.city || '—'}</p>
                        </td>
                        <td><Badge tone="burgundy">{bizName(p.businessId)}</Badge></td>
                        <td className="text-[var(--text-soft)] text-xs">{p.phone || '—'}</td>
                        <td className="text-[var(--text-soft)] text-xs whitespace-nowrap">{p.since ? formatDate(p.since) : '—'}</td>
                        <td className="text-right"><Money value={bal} sign className="font-semibold" /></td>
                        <td className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditing(p); setFormOpen(true) }} aria-label="Edit"><Pencil size={14} /></button>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(p)} aria-label="Delete"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                      {expanded === p.id && (
                        <tr>
                          <td colSpan={6} className="bg-[var(--surface-2)] p-0">
                            <div className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-faint)]">Ledger — {p.name}</p>
                                <Link to="/bahi-khata" className="text-xs font-semibold text-[var(--color-gold)] hover:underline">Open in Bahi Khata →</Link>
                              </div>
                              {ledger.length === 0 ? <p className="text-sm text-[var(--text-soft)]">No ledger entries yet.</p> : (
                                <table className="table">
                                  <thead><tr><th>Date</th><th>Particulars</th><th className="text-right">Debit</th><th className="text-right">Credit</th><th className="text-right">Balance</th></tr></thead>
                                  <tbody>
                                    {ledger.slice(-6).map((e) => (
                                      <tr key={e.id}>
                                        <td className="text-xs">{formatDate(e.date)}</td>
                                        <td className="text-xs">{e.particulars}</td>
                                        <td className="text-right tnum text-xs">{e.debit ? <Money value={e.debit} /> : '—'}</td>
                                        <td className="text-right tnum text-xs">{e.credit ? <Money value={e.credit} /> : '—'}</td>
                                        <td className="text-right tnum text-xs font-semibold"><Money value={e.balance} /></td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <PartyForm key={editing?.id || 'new'} open={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} onSubmit={save} initial={editing} type={type} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} danger
        onConfirm={() => { removeItem(collection, deleting.id); toast(`${type} removed`, 'info') }}
        title={`Delete ${type}?`} message={`Remove "${deleting?.name}"? Ledger history in Bahi Khata is kept for audit.`} />
    </div>
  )
}

export function CustomersPage() {
  return <PartyTable type="customer" title="Customers" subtitle="Party-wise receivables from the Bahi Khata." />
}

export function SuppliersPage() {
  return <PartyTable type="supplier" title="Suppliers" subtitle="Vendor profiles and outstanding payables." />
}

/* ---------------- Receivables & Payables ---------------- */
function DueTable({ type }) {
  const { db } = useStore()
  const collection = type === 'customer' ? 'customers' : 'suppliers'
  const isCust = type === 'customer'

  const rows = db[collection].map((p) => {
    const ledger = partyLedger(db.ledgerEntries, p.id)
    const bal = ledger.length ? ledger[ledger.length - 1].balance : 0
    const lastDate = ledger.length ? ledger[ledger.length - 1].date : null
    const ageDays = lastDate ? Math.floor((Date.now() - new Date(lastDate)) / 86400000) : 0
    return { ...p, bal, lastDate, ageDays, status: bal <= 0 ? 'settled' : ageDays > 45 ? 'overdue' : ageDays > 20 ? 'due' : 'pending' }
  }).filter((r) => r.bal !== 0)

  const total = rows.reduce((s, r) => s + Math.abs(r.bal), 0)

  return (
    <div className="space-y-4 fade-up">
      <PageHeader
        eyebrow="Business Finance"
        title={isCust ? 'Receivables' : 'Payables'}
        subtitle={isCust ? 'Money customers owe your businesses.' : 'Money your businesses owe suppliers.'}
      />
      <div className="grid grid-cols-2 gap-3 max-w-md">
        <StatCard label={isCust ? 'Total Receivable' : 'Total Payable'} value={total} icon={ArrowRight} tone={isCust ? 'heritage' : 'burgundy'} sub={`${rows.length} open ${type}s`} />
        <StatCard label="Overdue (>45 days)" value={rows.filter((r) => r.status === 'overdue').reduce((s, r) => s + Math.abs(r.bal), 0)} icon={ArrowRight} tone="light" />
      </div>
      <Card>
        {rows.length === 0 ? <EmptyState title="All settled" message={`No outstanding ${type} balances.`} /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{isCust ? 'Customer' : 'Supplier'}</th><th>Last activity</th><th>Status</th><th className="text-right">{isCust ? 'Receivable' : 'Payable'}</th><th className="text-right"></th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <p className="font-medium">{r.name}</p>
                      <p className="text-[0.7rem] text-[var(--text-faint)]">{r.city}</p>
                    </td>
                    <td className="text-xs text-[var(--text-soft)]">{r.lastDate ? formatDate(r.lastDate) : '—'}{r.ageDays > 0 ? ` · ${r.ageDays}d ago` : ''}</td>
                    <td>
                      <Badge tone={r.status === 'overdue' ? 'burgundy' : r.status === 'due' ? 'amber' : 'gold'}>{r.status}</Badge>
                    </td>
                    <td className="text-right"><Money value={Math.abs(r.bal)} className="font-semibold" /></td>
                    <td className="text-right"><Link to="/bahi-khata" className="text-xs font-semibold text-[var(--color-gold)] hover:underline">Ledger →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="text-[0.7rem] text-[var(--text-faint)]">Balances are computed live from Bahi Khata ledger entries.</p>
    </div>
  )
}

export function ReceivablesPage() {
  return <DueTable type="customer" />
}

export function PayablesPage() {
  return <DueTable type="supplier" />
}

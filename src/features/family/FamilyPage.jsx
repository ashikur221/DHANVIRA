import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Home, Wallet, Target, Activity, Plus, Pencil, Trash2 } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { ProgressBar } from '../../components/common/Progress'
import { Money } from '../../components/common/Money'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { useStore } from '../../context/AppContext'
import { useFinance } from '../../hooks/useFinance'
import { formatCurrency, timeAgo } from '../../utils/format'
import { sum } from '../../utils/calc'

export function FamilyPage() {
  const { db, settings, addItem, updateItem, removeItem, toast } = useStore()
  const fin = useFinance()
  const [memberForm, setMemberForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [selected, setSelected] = useState(null)
  const [mf, setMf] = useState({ name: '', relation: '', age: '', role: '' })

  const sharedExpenses = db.transactions.filter((t) => t.scope === 'personal' && ['Groceries', 'Dining', 'Entertainment', 'Health'].includes(t.category))
  const sharedTotal = sum(sharedExpenses, (t) => t.amount)

  const openNew = () => { setEditing(null); setMf({ name: '', relation: '', age: '', role: '' }); setMemberForm(true) }
  const openEdit = (m) => { setEditing(m); setMf({ name: m.name, relation: m.relation, age: m.age, role: m.role }); setMemberForm(true) }

  const saveMember = () => {
    if (!mf.name.trim()) { toast('Name required', 'error'); return }
    const payload = { ...mf, age: Number(mf.age) || 0, avatar: mf.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(), color: editing?.color || '#123d32' }
    if (editing) updateItem('familyMembers', editing.id, payload)
    else addItem('familyMembers', payload)
    toast(editing ? 'Member updated' : 'Member added')
    setMemberForm(false)
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Family Management"
        title="Family Management"
        subtitle="Household members, shared finances and family goals."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={15} /> Add member</button>}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Family Members" value={db.familyMembers.length} icon={Users} tone="heritage" />
        <StatCard label="Shared Spend (6 mo)" value={sharedTotal} icon={Home} tone="gold" sub="Groceries, dining, health" />
        <StatCard label="Family Goals" value={db.goals.length} icon={Target} tone="burgundy" />
        <StatCard label="Household Net Worth" value={null} text={formatCurrency(db.assets.filter((a) => a.scope === 'personal').reduce((s, a) => s + a.value, 0) - db.liabilities.filter((l) => l.scope === 'personal').reduce((s, l) => s + l.value, 0), settings.currency)} icon={Wallet} tone="light" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* members */}
        <Card className="xl:col-span-1">
          <CardHeader title="Members" subtitle="Tap a member for details" />
          <div className="px-3 pb-3 space-y-1">
            {db.familyMembers.map((m) => (
              <button key={m.id} onClick={() => setSelected(selected === m.id ? null : m.id)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[var(--surface-2)] transition-colors text-left">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: m.color }}>
                  {m.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{m.name}</p>
                  <p className="text-[0.7rem] text-[var(--text-faint)] truncate">{m.relation} · {m.role}</p>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(m)} aria-label="Edit"><Pencil size={13} /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(m)} aria-label="Delete"><Trash2 size={13} /></button>
                </div>
              </button>
            ))}
          </div>
          {selected && (() => {
            const m = db.familyMembers.find((x) => x.id === selected)
            if (!m) return null
            const acts = db.familyActivity.filter((a) => a.memberId === m.id)
            return (
              <div className="border-t border-[var(--border)] p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ background: m.color }}>{m.avatar}</div>
                  <div>
                    <p className="font-display text-lg font-semibold">{m.name}</p>
                    <p className="text-xs text-[var(--text-faint)]">{m.relation} · Age {m.age}</p>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-soft)] mb-3">{m.role}</p>
                <p className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--text-faint)] mb-2">Recent activity</p>
                {acts.length === 0 && <p className="text-sm text-[var(--text-soft)]">No recorded activity.</p>}
                {acts.map((a) => (
                  <div key={a.id} className="flex justify-between text-xs py-1.5 border-b border-[var(--border)] last:border-0">
                    <span className="text-[var(--text-soft)]">{a.text}</span>
                    <span className="flex items-center gap-2">
                      <Money value={a.amount} sign className="font-semibold" />
                      <span className="text-[var(--text-faint)]">{timeAgo(a.time)}</span>
                    </span>
                  </div>
                ))}
              </div>
            )
          })()}
        </Card>

        {/* shared finance + budgets */}
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <CardHeader title="Shared Financial Overview" subtitle="Household-level positions" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 pt-0">
              {[
                ['Household assets', fin.personalAssets],
                ['Household liabilities', fin.personalLiab],
                ['Personal net worth', fin.personalNetWorth],
                ['Liquid cash', fin.availableCash],
              ].map(([l, v]) => (
                <div key={l} className="bg-[var(--surface-2)] rounded-xl p-3">
                  <p className="text-[0.62rem] uppercase tracking-wider text-[var(--text-faint)]">{l}</p>
                  <p className="font-display text-base font-semibold tnum truncate">{formatCurrency(v, settings.currency)}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader title="Family Budgets" subtitle="Shared monthly limits" />
              <div className="px-5 pb-4 space-y-3">
                {db.familyBudgets.map((b) => (
                  <div key={b.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[var(--text-soft)]">{b.category}</span>
                      <span className="tnum text-[var(--text-faint)]">{formatCurrency(b.limit, settings.currency)}</span>
                    </div>
                    <ProgressBar value={Math.min(b.limit, b.limit * 0.6)} max={b.limit} tone="gold" />
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <CardHeader title="Family Goals" subtitle="Shared savings targets" action={<Link to="/savings" className="text-xs font-semibold text-[var(--color-gold)] hover:underline">View all →</Link>} />
              <div className="px-5 pb-4 space-y-3">
                {db.goals.slice(0, 4).map((g) => (
                  <div key={g.id} className="flex items-center justify-between text-sm">
                    <span className="text-[var(--text-soft)] truncate pr-2">{g.name}</span>
                    <span className="tnum font-medium shrink-0">{Math.round((g.current / g.target) * 100)}%</span>
                  </div>
                ))}
                <p className="text-[0.7rem] text-[var(--text-faint)]">Manage goals in Savings & Goals.</p>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Shared Activity" subtitle="Recent household entries" icon={Activity} />
            <div className="px-5 pb-3">
              {db.familyActivity.map((a) => {
                const m = db.familyMembers.find((x) => x.id === a.memberId)
                return (
                  <div key={a.id} className="flex items-center gap-3 py-2.5 border-b border-[var(--border)] last:border-0">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[0.6rem] font-bold shrink-0" style={{ background: m?.color || '#999' }}>
                      {m?.avatar}
                    </div>
                    <p className="text-sm flex-1 min-w-0 truncate"><span className="font-medium">{m?.name}</span> — {a.text}</p>
                    <Money value={a.amount} sign className="text-sm font-semibold shrink-0" />
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={memberForm} onClose={() => setMemberForm(false)} title={editing ? 'Edit Member' : 'Add Family Member'} footer={
        <><button className="btn btn-outline" onClick={() => setMemberForm(false)}>Cancel</button><button className="btn btn-primary" onClick={saveMember}>Save</button></>
      }>
        <div className="space-y-3">
          <FormField label="Full name" required><TextInput value={mf.name} onChange={(e) => setMf({ ...mf, name: e.target.value })} /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Relation"><TextInput value={mf.relation} onChange={(e) => setMf({ ...mf, relation: e.target.value })} placeholder="e.g. Spouse" /></FormField>
            <FormField label="Age"><TextInput type="number" value={mf.age} onChange={(e) => setMf({ ...mf, age: e.target.value })} /></FormField>
          </div>
          <FormField label="Role"><TextInput value={mf.role} onChange={(e) => setMf({ ...mf, role: e.target.value })} placeholder="e.g. Student" /></FormField>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} danger
        onConfirm={() => { removeItem('familyMembers', deleting.id); toast('Member removed', 'info') }}
        title="Remove member?" message={`Remove ${deleting?.name} from the family view?`} confirmLabel="Remove" />
    </div>
  )
}


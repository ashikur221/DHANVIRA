import { useState } from 'react'
import { Plus, Pencil, Trash2, Shield, Home, GraduationCap, Briefcase, Palmtree, Car, Target } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { Card } from '../../components/common/Card'
import { StatCard } from '../../components/common/StatCard'
import { ProgressRing, ProgressBar } from '../../components/common/Progress'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput } from '../../components/forms/FormField'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Badge } from '../../components/common/Badge'
import { EmptyState } from '../../components/common/EmptyState'
import { useStore } from '../../context/AppContext'
import { formatCurrency, formatDate } from '../../utils/format'
import { sum } from '../../utils/calc'
import { cn } from '../../utils/cn'

const ICONS = { shield: Shield, home: Home, 'graduation-cap': GraduationCap, briefcase: Briefcase, palmtree: Palmtree, car: Car, target: Target }

export function SavingsPage() {
  const { db, settings, addItem, updateItem, removeItem, toast } = useStore()
  const [formOpen, setFormOpen] = useState(false)
  const [contributing, setContributing] = useState(null)
  const [amount, setAmount] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [f, setF] = useState({ name: '', description: '', target: '', targetDate: '', monthly: '', icon: 'target' })

  const totalSaved = sum(db.goals, (g) => g.current)
  const totalTarget = sum(db.goals, (g) => g.target)
  const overallPct = totalTarget ? (totalSaved / totalTarget) * 100 : 0

  const openNew = () => { setEditing(null); setF({ name: '', description: '', target: '', targetDate: '', monthly: '', icon: 'target' }); setFormOpen(true) }
  const openEdit = (g) => { setEditing(g); setF({ name: g.name, description: g.description || '', target: g.target, targetDate: g.targetDate, monthly: g.monthly || '', icon: g.icon || 'target' }); setFormOpen(true) }

  const saveGoal = () => {
    if (!f.name.trim() || !f.target) { toast('Name and target are required', 'error'); return }
    const payload = { ...f, target: Number(f.target), monthly: Number(f.monthly) || 0, current: editing?.current ?? 0, color: editing?.color || '#123d32' }
    if (editing) updateItem('goals', editing.id, payload)
    else addItem('goals', payload)
    toast(editing ? 'Goal updated' : 'Goal created')
    setFormOpen(false)
  }

  const contribute = () => {
    const v = Number(amount)
    if (!v || v <= 0) { toast('Enter a valid amount', 'error'); return }
    updateItem('goals', contributing.id, { current: contributing.current + v })
    toast(`Contributed ${formatCurrency(v, settings.currency)} to ${contributing.name}`)
    setContributing(null); setAmount('')
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Savings & Goals"
        title="Savings & Goals"
        subtitle="Corpus targets for emergencies, family, education and aspirations."
        actions={<button className="btn btn-primary" onClick={openNew}><Plus size={15} /> New goal</button>}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Saved" value={totalSaved} icon={Target} tone="heritage" />
        <StatCard label="Total Target" value={totalTarget} icon={Target} tone="light" />
        <StatCard label="Overall Progress" value={null} text={`${Math.round(overallPct)}%`} icon={Target} tone="gold" />
        <StatCard label="Active Goals" value={db.goals.length} icon={Target} tone="burgundy" />
      </div>

      {db.goals.length === 0 ? (
        <Card><EmptyState title="No goals yet" message="Create your first savings goal." action={<button className="btn btn-primary" onClick={openNew}>New goal</button>} /></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {db.goals.map((g) => {
            const Icon = ICONS[g.icon] || Target
            const pct = Math.min(100, (g.current / g.target) * 100)
            const done = pct >= 100
            return (
              <Card key={g.id} className="p-5 card-hover flex flex-col">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${g.color}1c`, color: g.color }}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold leading-tight">{g.name}</h3>
                      <p className="text-[0.7rem] text-[var(--text-faint)]">{g.description}</p>
                    </div>
                  </div>
                  {done && <Badge tone="emerald">Achieved</Badge>}
                </div>
                <div className="flex items-center gap-4 mt-4">
                  <ProgressRing value={g.current} max={g.target} size={76} stroke={7} tone={g.color}>
                    <span className="text-xs font-bold tnum">{Math.round(pct)}%</span>
                  </ProgressRing>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-faint)]">Saved</span>
                      <span className="tnum font-semibold">{formatCurrency(g.current, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-faint)]">Target</span>
                      <span className="tnum">{formatCurrency(g.target, settings.currency)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-faint)]">By</span>
                      <span className="tnum">{formatDate(g.targetDate, 'MMM yyyy')}</span>
                    </div>
                  </div>
                </div>
                <ProgressBar value={g.current} max={g.target} tone="gold" className="mt-4" />
                <div className="flex gap-2 mt-4">
                  <button className="btn btn-primary btn-sm flex-1" onClick={() => { setContributing(g); setAmount('') }}>Contribute</button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(g)} aria-label="Edit"><Pencil size={14} /></button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(g)} aria-label="Delete"><Trash2 size={14} /></button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* goal form */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Goal' : 'New Savings Goal'} wide footer={
        <><button className="btn btn-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={saveGoal}>Save goal</button></>
      }>
        <div className="space-y-3">
          <FormField label="Goal name" required><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Emergency Fund" /></FormField>
          <FormField label="Description"><TextInput value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></FormField>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Target (₹)" required><TextInput type="number" min="1" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} /></FormField>
            <FormField label="Monthly save"><TextInput type="number" min="0" value={f.monthly} onChange={(e) => setF({ ...f, monthly: e.target.value })} /></FormField>
            <FormField label="Target date"><TextInput type="date" value={f.targetDate} onChange={(e) => setF({ ...f, targetDate: e.target.value })} /></FormField>
          </div>
          <FormField label="Icon">
            <div className="flex gap-2 flex-wrap">
              {Object.keys(ICONS).map((k) => {
                const I = ICONS[k]
                return (
                  <button type="button" key={k} onClick={() => setF({ ...f, icon: k })}
                    className={cn('btn btn-sm btn-icon', f.icon === k ? 'btn-primary' : 'btn-outline')} aria-label={k}>
                    <I size={15} />
                  </button>
                )
              })}
            </div>
          </FormField>
        </div>
      </Modal>

      {/* contribute */}
      <Modal open={!!contributing} onClose={() => setContributing(null)} title={`Contribute — ${contributing?.name}`} footer={
        <><button className="btn btn-outline" onClick={() => setContributing(null)}>Cancel</button><button className="btn btn-primary" onClick={contribute}>Add funds</button></>
      }>
        <FormField label="Amount (₹)" required>
          <TextInput type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" autoFocus />
        </FormField>
        {contributing && (
          <p className="text-xs text-[var(--text-faint)] mt-2">
            Current: {formatCurrency(contributing.current, settings.currency)} · Target: {formatCurrency(contributing.target, settings.currency)}
          </p>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} danger
        onConfirm={() => { removeItem('goals', deleting.id); toast('Goal removed', 'info') }}
        title="Delete goal?" message={`Remove "${deleting?.name}"?`} confirmLabel="Delete" />
    </div>
  )
}


import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, CheckCircle2, Circle, NotebookPen } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { SearchInput } from '../../components/common/SearchInput'
import { FormField, TextInput, SelectInput, TextArea } from '../../components/forms/FormField'
import { useStore } from '../../context/AppContext'
import { formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'

const PRIORITIES = [
  { value: 'low', label: 'Low', tone: 'sand' },
  { value: 'medium', label: 'Medium', tone: 'gold' },
  { value: 'high', label: 'High', tone: 'burgundy' },
]
const priMeta = (p) => PRIORITIES.find((x) => x.value === p) || PRIORITIES[0]

const todayKey = () => formatDate(new Date(), 'yyyy-MM-dd')

function TaskForm({ initial, onClose, onSubmit }) {
  const [f, setF] = useState({
    title: initial?.title || '',
    note: initial?.note || '',
    priority: initial?.priority || 'medium',
    dueDate: initial?.dueDate || '',
    done: initial?.done || false,
  })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return setError('Task title is required')
    onSubmit({
      title: f.title.trim(),
      note: f.note || undefined,
      priority: f.priority,
      dueDate: f.dueDate || undefined,
      done: !!f.done,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? 'Edit Task' : 'New Task'}
      subtitle="Saved to your notebook"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="task-form" className="btn btn-primary">{initial ? 'Save changes' : 'Add task'}</button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="space-y-4">
        <FormField label="Task" required error={error}>
          <TextInput placeholder="e.g. Pay bKash loan installment" value={f.title} onChange={set('title')} autoFocus />
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Priority">
            <SelectInput value={f.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </SelectInput>
          </FormField>
          <FormField label="Due date">
            <TextInput type="date" value={f.dueDate || ''} onChange={set('dueDate')} />
          </FormField>
        </div>
        <FormField label="Note">
          <TextArea placeholder="Optional details…" value={f.note} onChange={set('note')} />
        </FormField>
        {initial && (
          <FormField label="Status">
            <div className="grid grid-cols-2 gap-2">
              {['todo', 'done'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setF({ ...f, done: s === 'done' })}
                  className={cn('btn', (s === 'done') === f.done ? 'btn-primary' : 'btn-outline')}
                >
                  {s === 'done' ? 'Completed' : 'To do'}
                </button>
              ))}
            </div>
          </FormField>
        )}
      </form>
    </Modal>
  )
}

export function TasksPage() {
  const { db, addItem, updateItem, removeItem, toast } = useStore()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('active') // active | done | all
  const [priority, setPriority] = useState('')
  const [form, setForm] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const rows = useMemo(() => {
    let list = db.tasks || []
    if (status === 'active') list = list.filter((t) => !t.done)
    if (status === 'done') list = list.filter((t) => t.done)
    if (priority) list = list.filter((t) => t.priority === priority)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((t) => t.title.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q))
    }
    const rank = { high: 0, medium: 1, low: 2 }
    return [...list].sort((a, b) => {
      if (!!a.done !== !!b.done) return a.done ? 1 : -1
      const da = a.dueDate || '9999', db_ = b.dueDate || '9999'
      if (da !== db_) return da.localeCompare(db_)
      return (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1)
    })
  }, [db.tasks, status, priority, query])

  const today = todayKey()
  const counts = useMemo(() => ({
    active: (db.tasks || []).filter((t) => !t.done).length,
    done: (db.tasks || []).filter((t) => t.done).length,
    today: (db.tasks || []).filter((t) => !t.done && t.dueDate === today).length,
  }), [db.tasks, today])

  const save = (data) => {
    if (form?.id) { updateItem('tasks', form.id, data); toast('Task updated') }
    else { addItem('tasks', data); toast('Task added') }
    setForm(null)
  }

  const toggle = (t) => {
    updateItem('tasks', t.id, { done: !t.done })
    toast(t.done ? 'Task reopened' : 'Task completed', 'info')
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Personal"
        title="Notebook"
        subtitle="Daily tasks and reminders — keep the household running."
        actions={
          <button className="btn btn-primary" onClick={() => setForm({})}>
            <Plus size={15} /> Add Task
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'To do', value: counts.active, tone: 'heritage' },
          { label: 'Due today', value: counts.today, tone: 'burgundy' },
          { label: 'Completed', value: counts.done, tone: 'gold' },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-[var(--text-faint)]">{s.label}</p>
            <p className="font-display text-2xl font-semibold tnum mt-1">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search tasks…" className="flex-1" />
        <SelectInput value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-40">
          <option value="active">Active</option>
          <option value="done">Completed</option>
          <option value="all">All</option>
        </SelectInput>
        <SelectInput value={priority} onChange={(e) => setPriority(e.target.value)} className="sm:w-36">
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </SelectInput>
      </div>

      <Card>
        {rows.length === 0 ? (
          <EmptyState
            icon={NotebookPen}
            title="Nothing here"
            message={status === 'done' ? 'No completed tasks yet.' : 'Add a task to get started — dues, reminders, household chores.'}
            action={status !== 'done' ? <button className="btn btn-primary" onClick={() => setForm({})}><Plus size={15} /> Add Task</button> : undefined}
          />
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {rows.map((t) => {
              const p = priMeta(t.priority)
              const overdue = !t.done && t.dueDate && t.dueDate < today
              return (
                <li key={t.id} className="flex items-start gap-3 px-5 py-3.5">
                  <button
                    onClick={() => toggle(t)}
                    className={cn('mt-0.5 shrink-0 transition-colors', t.done ? 'text-[var(--color-success)]' : 'text-[var(--text-faint)] hover:text-[var(--color-gold)]')}
                    aria-label={t.done ? 'Mark as to-do' : 'Mark complete'}
                  >
                    {t.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm font-medium', t.done ? 'line-through text-[var(--text-faint)]' : 'text-[var(--text)]')}>
                      {t.title}
                    </p>
                    {t.note && <p className="text-[0.75rem] text-[var(--text-soft)] mt-0.5 line-clamp-2">{t.note}</p>}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <Badge tone={p.tone}>{p.label}</Badge>
                      {t.dueDate && (
                        <span className={cn('text-[0.7rem] font-medium', overdue ? 'text-[var(--color-danger)]' : 'text-[var(--text-faint)]')}>
                          {overdue ? 'Overdue · ' : ''}{formatDate(t.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setForm(t)} aria-label="Edit task"><Pencil size={14} /></button>
                    <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(t)} aria-label="Delete task"><Trash2 size={14} /></button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      {form && (
        <TaskForm
          initial={form.id ? form : null}
          onClose={() => setForm(null)}
          onSubmit={save}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => { removeItem('tasks', deleting.id); toast('Task deleted', 'info') }}
        title="Delete task?"
        message={`"${deleting?.title}" will be removed from your notebook.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}

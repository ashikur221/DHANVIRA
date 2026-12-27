import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Card } from '../common/Card'
import { SearchInput } from '../common/SearchInput'
import { SelectInput } from '../forms/FormField'
import { CategoryBadge } from '../common/Badge'
import { Money } from '../common/Money'
import { EmptyState } from '../common/EmptyState'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { TransactionForm } from './TransactionForm'
import { TransactionItem } from '../common/TransactionItem'
import { useStore } from '../../context/AppContext'
import { formatDate } from '../../utils/format'
import { categories } from '../../data/transactions'

const PAGE_SIZE = 10

export function TransactionLedger({ mode = 'expense', scope = 'all', actions }) {
  const { db, addItem, updateItem, removeItem, toast } = useStore()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('')
  const [sort, setSort] = useState('date-desc')
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const isIncome = mode === 'income'
  const type = isIncome ? 'income' : 'expense'

  const rows = useMemo(() => {
    let list = db.transactions.filter((t) => t.type === type)
    if (scope !== 'all') list = list.filter((t) => t.scope === scope)
    if (cat) list = list.filter((t) => t.category === cat)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((t) => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
    }
    list = [...list].sort((a, b) => {
      if (sort === 'date-asc') return a.date.localeCompare(b.date)
      if (sort === 'amount-desc') return b.amount - a.amount
      if (sort === 'amount-asc') return a.amount - b.amount
      return b.date.localeCompare(a.date)
    })
    return list
  }, [db.transactions, type, scope, cat, query, sort])

  const total = rows.reduce((s, t) => s + t.amount, 0)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const catOptions = scope === 'business'
    ? (isIncome ? categories.businessIncome : ['Inventory Purchase', 'Salaries', 'Rent & Utilities', 'Logistics', 'Marketing', 'Miscellaneous'])
    : (isIncome ? categories.income : categories.expense)

  const save = (data) => {
    if (editing) updateItem('transactions', editing.id, data)
    else addItem('transactions', data)
    toast(editing ? 'Entry updated' : 'Entry added')
    setFormOpen(false); setEditing(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(0) }} placeholder="Search description or category…" className="flex-1" />
        <SelectInput value={cat} onChange={(e) => { setCat(e.target.value); setPage(0) }} className="sm:w-52">
          <option value="">All categories</option>
          {catOptions.map((c) => <option key={c} value={c}>{c}</option>)}
        </SelectInput>
        <SelectInput value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-44">
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Amount: high → low</option>
          <option value="amount-asc">Amount: low → high</option>
        </SelectInput>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus size={15} /> Add {isIncome ? 'Income' : 'Expense'}
        </button>
      </div>

      <Card>
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)]">
          <p className="text-sm text-[var(--text-soft)]">
            <span className="font-semibold text-[var(--text)] tnum">{rows.length}</span> entries · Total{' '}
            <Money value={total} className="font-semibold text-[var(--text)]" />
          </p>
        </div>
        {pageRows.length === 0 ? (
          <EmptyState title={`No ${type === 'income' ? 'income' : 'expenses'} found`} message="Adjust filters or add a new entry." />
        ) : (
          <>
            {/* desktop table */}
            <div className="table-wrap hidden md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th><th>Description</th><th>Category</th><th>Method</th><th>Account</th><th className="text-right">Amount</th><th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((t) => {
                    const acc = db.accounts.find((a) => a.id === t.accountId)
                    return (
                      <tr key={t.id}>
                        <td className="whitespace-nowrap text-[var(--text-soft)]">{formatDate(t.date)}</td>
                        <td className="font-medium text-[var(--text)] max-w-[260px] truncate">{t.description}</td>
                        <td><CategoryBadge category={t.category} /></td>
                        <td className="capitalize text-[var(--text-soft)]">{t.method || '—'}</td>
                        <td className="text-[var(--text-soft)]">{acc?.name || '—'}</td>
                        <td className="text-right"><Money value={t.type === 'income' ? t.amount : -t.amount} sign className="font-semibold" /></td>
                        <td className="text-right whitespace-nowrap">
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditing(t); setFormOpen(true) }} aria-label="Edit"><Pencil size={14} /></button>
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setDeleting(t)} aria-label="Delete"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {/* mobile list */}
            <div className="md:hidden px-4 pb-3">
              {pageRows.map((t) => <TransactionItem key={t.id} txn={t} />)}
            </div>
          </>
        )}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--text-faint)]">Page {page + 1} of {pages}</p>
            <div className="flex gap-2">
              <button className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft size={14} /> Prev</button>
              <button className="btn btn-outline btn-sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next <ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </Card>

      <TransactionForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        onSubmit={save}
        initial={editing}
        mode={mode}
        fixedScope={scope === 'all' ? undefined : scope}
      />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => { removeItem('transactions', deleting.id); toast('Entry deleted', 'info') }}
        title="Delete entry?"
        message={`This will permanently remove "${deleting?.description}" from the demo ledger.`}
        confirmLabel="Delete"
        danger
      />
      {actions}
    </div>
  )
}

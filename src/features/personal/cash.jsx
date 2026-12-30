import { useMemo, useState } from 'react'
import { Banknote, Plus, ArrowDownLeft, ArrowUpRight, Landmark, Smartphone, Wallet } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { Modal } from '../../components/common/Modal'
import { EmptyState } from '../../components/common/EmptyState'
import { FormField, TextInput, SelectInput } from '../../components/forms/FormField'
import { useStore } from '../../context/AppContext'
import { formatCurrency, formatDate } from '../../utils/format'
import { sum, thisMonth } from '../../utils/calc'
import { cn } from '../../utils/cn'

const today = () => formatDate(new Date(), 'yyyy-MM-dd')

const KIND_LABELS = {
  deposit: 'Cash added',
  withdraw: 'Cash withdrawn',
  adjust: 'Balance adjusted',
  transfer_in: 'Transfer in',
  transfer_out: 'Transfer out',
  income: 'Income',
  expense: 'Expense',
}

// Flatten account transactions touching any of the given account ids into
// per-account rows with direction + balance-after where recorded.
function accountRows(transactions, accountIds) {
  const ids = new Set(accountIds)
  const rows = []
  transactions.forEach((t) => {
    const at = t.accountTx
    if (at?.kind === 'transfer') {
      if (ids.has(at.from?.accountId)) {
        rows.push({ t, accountId: at.from.accountId, kind: 'transfer_out', dir: 'out', amount: t.amount, next: at.from.newBalance })
      }
      if (ids.has(at.to?.accountId)) {
        rows.push({ t, accountId: at.to.accountId, kind: 'transfer_in', dir: 'in', amount: t.amount, next: at.to.newBalance })
      }
      return
    }
    if (ids.has(t.accountId)) {
      if (at && at.kind && at.kind !== 'transfer') {
        const delta = (at.newBalance ?? 0) - (at.previousBalance ?? 0)
        rows.push({ t, accountId: t.accountId, kind: at.kind, dir: delta >= 0 ? 'in' : 'out', amount: Math.abs(delta), next: at.newBalance })
      } else {
        rows.push({ t, accountId: t.accountId, kind: t.type === 'income' ? 'income' : 'expense', dir: t.type === 'income' ? 'in' : 'out', amount: t.amount, next: null })
      }
    } else if (ids.has(t.toAccountId)) {
      rows.push({ t, accountId: t.toAccountId, kind: 'transfer_in', dir: 'in', amount: t.amount, next: null })
    }
  })
  return rows.sort((a, b) => b.t.date.localeCompare(a.t.date))
}

/* ---------------- quick add / withdraw modal ---------------- */

function CashActionModal({ action, accounts, onClose, onSubmit }) {
  const { account, mode } = action || {}
  const isDeposit = mode === 'deposit'
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState(accounts[0]?.id || '')
  const [date, setDate] = useState(today())
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const selected = accounts.find((a) => a.id === accountId)
  const value = Number(amount) || 0
  const overdraw = !isDeposit && selected && value > (selected.balance || 0)

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!(value > 0)) return setError('Enter a valid amount')
    if (overdraw) return setError('Amount exceeds the cash balance')
    onSubmit({
      accountId,
      kind: mode,
      amount: value,
      newBalance: value,
      date,
      description: note || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={!!action}
      onClose={onClose}
      title={isDeposit ? 'Add Cash' : 'Withdraw Cash'}
      subtitle={account ? `${account.name} — balance ${formatCurrency(account.balance || 0, account.currency || 'BDT')}` : ''}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="cash-action-form" className="btn btn-primary" disabled={overdraw}>Confirm</button>
        </>
      }
    >
      {account && (
        <form id="cash-action-form" onSubmit={submit} className="space-y-4" key={`${account.id}-${mode}`}>
          {accounts.length > 1 && (
            <FormField label="Cash account">
              <SelectInput value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </SelectInput>
            </FormField>
          )}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Amount (৳)" required>
              <TextInput type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
            </FormField>
            <FormField label="Date" required>
              <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
          </div>
          <FormField label="Note">
            <TextInput placeholder={isDeposit ? 'e.g. Cash withdrawn from bank' : 'e.g. Paid household expense'} value={note} onChange={(e) => setNote(e.target.value)} />
          </FormField>
          {selected && value > 0 && (
            <p className="text-xs text-[var(--text-soft)] rounded-lg bg-[var(--surface-2)] border border-[var(--border)] px-3 py-2">
              New balance: <span className="font-semibold tnum">{formatCurrency(isDeposit ? (selected.balance || 0) + value : (selected.balance || 0) - value, selected.currency || 'BDT')}</span>
            </p>
          )}
          {error && <p className="error-text">{error}</p>}
        </form>
      )}
    </Modal>
  )
}

/* ---------------- page ---------------- */

export function CashPage() {
  const { db, recordAccountEntry, toast } = useStore()
  const [action, setAction] = useState(null)
  const [kindFilter, setKindFilter] = useState('')

  const cashAccounts = useMemo(
    () => db.accounts.filter((a) => a.scope === 'personal' && a.type === 'cash' && a.status !== 'archived'),
    [db.accounts]
  )
  const cashIds = useMemo(() => cashAccounts.map((a) => a.id), [cashAccounts])
  const cashTotal = sum(cashAccounts, (a) => Number(a.balance) || 0)
  const allPersonal = db.accounts.filter((a) => a.scope === 'personal' && a.status !== 'archived')
  const liquidTotal = sum(allPersonal, (a) => Number(a.balance) || 0)
  const cashShare = liquidTotal > 0 ? Math.round((cashTotal / liquidTotal) * 100) : 0

  const rows = useMemo(() => accountRows(db.transactions, cashIds), [db.transactions, cashIds])
  const monthTxns = useMemo(() => thisMonth(rows.map((r) => ({ ...r.t, _row: r })), (t) => t.date), [rows])

  const added = sum(monthTxns.filter((t) => t._row.dir === 'in'), (t) => t._row.amount)
  const withdrawn = sum(monthTxns.filter((t) => t._row.dir === 'out'), (t) => t._row.amount)
  const netFlow = added - withdrawn

  const filteredRows = kindFilter ? rows.filter((r) => r.kind === kindFilter) : rows

  const submitAction = ({ accountId, kind, amount, date, description }) => {
    recordAccountEntry({ accountId, kind, amount, date, description })
    toast(kind === 'deposit' ? 'Cash added' : 'Cash withdrawn')
  }

  const kindOptions = [...new Set(rows.map((r) => r.kind))]

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Personal Finance"
        title="Cash in Hand"
        subtitle="Physical cash you hold — tracked separately from bank and mobile balances, counted as a personal asset."
        actions={
          cashAccounts.length > 0 && (
            <>
              <button className="btn btn-outline" onClick={() => setAction({ account: cashAccounts[0], mode: 'withdraw' })}>
                <ArrowUpRight size={15} /> Withdraw
              </button>
              <button className="btn btn-primary" onClick={() => setAction({ account: cashAccounts[0], mode: 'deposit' })}>
                <ArrowDownLeft size={15} /> Add Cash
              </button>
            </>
          )
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Cash in Hand" value={cashTotal} icon={Banknote} tone="heritage" sub={`${cashAccounts.length} cash account${cashAccounts.length === 1 ? '' : 's'}`} />
        <StatCard label="Share of Liquid Funds" value={`${cashShare}%`} icon={Wallet} tone="gold" sub={`of ${formatCurrency(liquidTotal, db.settings.currency)} total`} />
        <StatCard label="Added — this month" value={added} icon={ArrowDownLeft} tone="light" sub="Deposits & transfers in" />
        <StatCard label="Withdrawn — this month" value={withdrawn} icon={ArrowUpRight} tone="burgundy" sub={`Net ${formatCurrency(netFlow, db.settings.currency)}`} />
      </div>

      {/* cash accounts */}
      <div>
        <h3 className="font-display text-lg font-semibold mb-3">Cash Accounts</h3>
        {cashAccounts.length === 0 ? (
          <Card>
            <EmptyState
              icon={Banknote}
              title="No cash accounts"
              message="Create a 'Cash' type account under Accounts & Wallets to start tracking physical cash."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {cashAccounts.map((a) => (
              <Card key={a.id} className="p-4 card-hover">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${a.color || '#c5a15b'}1c`, color: a.color || '#c5a15b' }}>
                    <Banknote size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{a.name}</p>
                    <p className="text-[0.7rem] text-[var(--text-faint)]">{a.institution || 'Cash account'}</p>
                  </div>
                </div>
                <Money value={a.balance || 0} currency={a.currency || 'BDT'} className="text-lg font-bold" />
                {a.description && <p className="text-[0.7rem] text-[var(--text-faint)] mt-1 line-clamp-2">{a.description}</p>}
                <div className="flex gap-1.5 mt-3">
                  <button className="btn btn-outline btn-sm flex-1" onClick={() => setAction({ account: a, mode: 'deposit' })}>
                    <Plus size={13} /> Add
                  </button>
                  <button className="btn btn-outline btn-sm flex-1" onClick={() => setAction({ account: a, mode: 'withdraw' })}>
                    <ArrowUpRight size={13} /> Withdraw
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* activity */}
      <Card>
        <CardHeader
          title="Cash Activity"
          subtitle="Every deposit, withdrawal and transfer touching your cash accounts"
          action={
            kindOptions.length > 1 && (
              <SelectInput value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="w-44">
                <option value="">All types</option>
                {kindOptions.map((k) => <option key={k} value={k}>{KIND_LABELS[k] || k}</option>)}
              </SelectInput>
            )
          }
        />
        {filteredRows.length === 0 ? (
          <EmptyState icon={Banknote} title="No cash activity yet" message="Add or withdraw cash to see history here." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th><th>Account</th><th>Type</th><th>Description</th>
                  <th className="text-right">Amount</th><th className="text-right">Balance after</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.slice(0, 30).map((r) => {
                  const acc = db.accounts.find((a) => a.id === r.accountId)
                  return (
                    <tr key={`${r.t.id}-${r.accountId}-${r.kind}`}>
                      <td className="whitespace-nowrap text-[var(--text-soft)]">{formatDate(r.t.date)}</td>
                      <td className="text-[var(--text-soft)]">{acc?.name || '—'}</td>
                      <td>
                        <Badge tone={r.dir === 'in' ? 'emerald' : r.dir === 'out' ? 'burgundy' : 'sand'}>
                          {KIND_LABELS[r.kind] || r.kind}
                        </Badge>
                      </td>
                      <td className="max-w-[240px] truncate" title={r.t.description}>{r.t.description}</td>
                      <td className="text-right whitespace-nowrap">
                        <Money
                          value={r.dir === 'in' ? r.amount : -r.amount}
                          sign
                          currency={acc?.currency || 'BDT'}
                          className={cn('font-semibold', r.dir === 'in' ? 'text-[var(--color-success)]' : 'text-[var(--text)]')}
                        />
                      </td>
                      <td className="text-right whitespace-nowrap text-[var(--text-soft)]">
                        {r.next == null ? '—' : formatCurrency(r.next, acc?.currency || 'BDT')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* other liquid balances reference */}
      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold mb-3">Other Liquid Balances</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Bank Accounts', value: db.accounts.filter((a) => a.scope === 'personal' && a.status !== 'archived' && !['cash', 'mobile_banking', 'wallet'].includes(a.type)).reduce((s, a) => s + (Number(a.balance) || 0), 0), icon: Landmark },
            { label: 'Mobile Banking', value: db.accounts.filter((a) => a.scope === 'personal' && a.status !== 'archived' && ['mobile_banking', 'wallet'].includes(a.type)).reduce((s, a) => s + (Number(a.balance) || 0), 0), icon: Smartphone },
            { label: 'Total Liquid', value: liquidTotal, icon: Wallet },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
              <div className="w-9 h-9 rounded-xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--text-soft)]">
                <s.icon size={16} />
              </div>
              <div>
                <p className="text-[0.7rem] text-[var(--text-faint)]">{s.label}</p>
                <Money value={s.value} className="font-bold" />
              </div>
            </div>
          ))}
        </div>
        <p className="text-[0.7rem] text-[var(--text-faint)] mt-3">
          All personal account balances — cash, bank and mobile — count as personal assets in Wealth Management.
        </p>
      </Card>

      <CashActionModal
        key={action ? `${action.account.id}-${action.mode}` : 'closed'}
        action={action}
        accounts={cashAccounts}
        onClose={() => setAction(null)}
        onSubmit={submitAction}
      />
    </div>
  )
}

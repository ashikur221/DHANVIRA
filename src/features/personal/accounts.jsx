import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Plus, Pencil, Archive, History, ArrowLeftRight, ArrowDownLeft, ArrowUpRight,
  Landmark, Smartphone, Banknote, Wallet, Briefcase, PiggyBank, CreditCard,
  MoreHorizontal, RotateCcw,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { FormField, TextInput, SelectInput } from '../../components/forms/FormField'
import { useStore } from '../../context/AppContext'
import { providerSuggestions, accountCurrencies } from '../../data/accounts'
import { formatCurrency, formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'

/* ---------------- account type / icon meta ---------------- */

const TYPE_META = {
  mobile_banking: { label: 'Mobile Banking', icon: Smartphone, color: '#3d5a80' },
  bank: { label: 'Bank Account', icon: Landmark, color: '#123d32' },
  cash: { label: 'Cash', icon: Banknote, color: '#c5a15b' },
  savings: { label: 'Savings Account', icon: PiggyBank, color: '#1f6f4a' },
  business: { label: 'Business Account', icon: Briefcase, color: '#6e2635' },
  other: { label: 'Other', icon: MoreHorizontal, color: '#6f6a5c' },
}

// legacy types stored by older versions of the app
const LEGACY_META = {
  wallet: { label: 'Mobile Wallet', icon: Smartphone, color: '#3d5a80' },
  card: { label: 'Card', icon: CreditCard, color: '#55503f' },
}

const ACCOUNT_COLORS = ['#123d32', '#6e2635', '#c5a15b', '#3d5a80', '#1f6f4a', '#9a6b1f', '#8a5f17', '#55503f']
const ACCOUNT_ICONS = [Landmark, Smartphone, Banknote, Wallet, Briefcase, PiggyBank, CreditCard, MoreHorizontal]
const ICON_NAMES = ['landmark', 'smartphone', 'banknote', 'wallet', 'briefcase', 'piggy-bank', 'credit-card', 'more-horizontal']

export function accountMeta(type) {
  return TYPE_META[type] || LEGACY_META[type] || TYPE_META.other
}

function balanceGroup(type) {
  if (type === 'cash') return 'cash'
  if (type === 'mobile_banking' || type === 'wallet') return 'mobile'
  return 'bank'
}

const today = () => formatDate(new Date(), 'yyyy-MM-dd')
const isArchived = (a) => a.status === 'archived'

/* ---------------- history helpers ---------------- */

const KIND_LABELS = {
  deposit: 'Deposit',
  withdraw: 'Withdrawal',
  adjust: 'Adjustment',
  transfer_in: 'Transfer In',
  transfer_out: 'Transfer Out',
  income: 'Income',
  expense: 'Expense',
}

function historyRows(transactions, accountId) {
  const rows = []
  transactions.forEach((t) => {
    const at = t.accountTx
    if (at?.kind === 'transfer') {
      if (at.from?.accountId === accountId) {
        rows.push({ t, kind: 'transfer_out', dir: 'out', amount: t.amount, prev: at.from.previousBalance, next: at.from.newBalance })
      }
      if ((at.to?.accountId === accountId || t.toAccountId === accountId) && at.to) {
        rows.push({ t, kind: 'transfer_in', dir: 'in', amount: t.amount, prev: at.to.previousBalance, next: at.to.newBalance })
      }
      return
    }
    if (t.accountId === accountId) {
      if (at && at.kind && at.kind !== 'transfer') {
        const delta = (at.newBalance ?? 0) - (at.previousBalance ?? 0)
        rows.push({
          t, kind: at.kind, dir: delta >= 0 ? 'in' : 'out',
          amount: Math.abs(delta), prev: at.previousBalance, next: at.newBalance,
        })
      } else {
        rows.push({
          t, kind: t.type === 'income' ? 'income' : 'expense',
          dir: t.type === 'income' ? 'in' : 'out',
          amount: t.amount, prev: null, next: null,
        })
      }
    } else if (t.toAccountId === accountId) {
      rows.push({ t, kind: 'transfer_in', dir: 'in', amount: t.amount, prev: null, next: null })
    }
  })
  return rows.sort((a, b) => b.t.date.localeCompare(a.t.date))
}

/* ---------------- account form (create / edit) ---------------- */

function AccountFormModal({ open, onClose, initial, onSubmit }) {
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '', type: 'mobile_banking', institution: '', balance: '', currency: 'BDT',
      description: '', color: '#3d5a80', icon: 'smartphone', status: 'active',
    },
  })
  const color = watch('color')
  const iconName = watch('icon')
  const IconCmp = ACCOUNT_ICONS[ICON_NAMES.indexOf(iconName)] || Smartphone

  const typeOptions = Object.keys(TYPE_META)
  const isLegacyType = initial?.type && !TYPE_META[initial.type]

  useEffect(() => {
    if (!open) return
    const meta = accountMeta(initial?.type || 'mobile_banking')
    reset({
      name: initial?.name || '',
      type: initial?.type || 'mobile_banking',
      institution: initial?.institution || '',
      balance: '',
      currency: initial?.currency || 'BDT',
      description: initial?.description || '',
      color: initial?.color || meta.color,
      icon: initial?.icon || ICON_NAMES[ACCOUNT_ICONS.indexOf(meta.icon)] || 'smartphone',
      status: initial?.status || 'active',
    })
  }, [open, initial, reset])

  const submit = (data) => {
    const balance = Number(data.balance)
    if (!initial && !(balance >= 0)) return
    onSubmit({
      ...data,
      balance: initial ? undefined : balance,
      institution: data.institution || undefined,
      description: data.description || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Account' : 'Add New Account'}
      subtitle="Manual account — no bank linking required"
      wide
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="account-form" className="btn btn-primary">{initial ? 'Save changes' : 'Create account'}</button>
        </>
      }
    >
      <form
        id="account-form"
        onSubmit={handleSubmit(submit)}
        className="space-y-4"
        key={initial?.id || 'new'}
      >
        <FormField label="Account name" required error={errors.name?.message}>
          <TextInput
            placeholder="e.g. bKash, Rocket, Nagad, Dutch-Bangla Bank"
            {...register('name', { required: 'Account name is required' })}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Account type" required error={errors.type?.message}>
            <SelectInput {...register('type', { required: 'Pick a type' })}>
              {isLegacyType && (
                <option value={initial.type}>{LEGACY_META[initial.type]?.label || initial.type}</option>
              )}
              {typeOptions.map((t) => (
                <option key={t} value={t}>{TYPE_META[t].label}</option>
              ))}
            </SelectInput>
          </FormField>
          <FormField label="Currency">
            <SelectInput {...register('currency')}>
              {accountCurrencies.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
          </FormField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Institution / provider" hint="bKash, Rocket, Nagad, bank name…">
            <TextInput list="provider-list" placeholder="e.g. bKash" {...register('institution')} />
            <datalist id="provider-list">
              {providerSuggestions.map((p) => <option key={p} value={p} />)}
            </datalist>
          </FormField>
          <FormField
            label="Current balance"
            required={!initial}
            error={errors.balance?.message}
            hint={initial ? 'Balance changes via Add / Withdraw / Transfer / Adjust' : undefined}
          >
            <TextInput
              type="number" min="0" step="0.01" placeholder="0.00"
              disabled={!!initial}
              {...register('balance', {
                required: initial ? false : 'Balance is required',
                min: { value: 0, message: 'Balance cannot be negative' },
              })}
            />
          </FormField>
        </div>

        <FormField label="Description" hint="Optional note about this account">
          <TextInput placeholder="e.g. Salary account, emergency fund…" {...register('description')} />
        </FormField>

        <FormField label="Account status">
          <div className="grid grid-cols-2 gap-2">
            {['active', 'archived'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setValue('status', s)}
                className={cn('btn', (watch('status') || 'active') === s ? 'btn-primary' : 'btn-outline')}
              >
                {s === 'active' ? 'Active' : 'Archived'}
              </button>
            ))}
          </div>
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Color">
            <div className="flex flex-wrap gap-2 pt-1">
              {ACCOUNT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('color', c)}
                  aria-label={`Color ${c}`}
                  className={cn('w-7 h-7 rounded-full border-2 transition-transform', color === c ? 'scale-110 border-[var(--text)]' : 'border-transparent')}
                  style={{ background: c }}
                />
              ))}
            </div>
          </FormField>
          <FormField label="Icon">
            <div className="flex flex-wrap gap-1.5 pt-1">
              {ACCOUNT_ICONS.map((Ic, i) => (
                <button
                  key={ICON_NAMES[i]}
                  type="button"
                  onClick={() => setValue('icon', ICON_NAMES[i])}
                  aria-label={`Icon ${ICON_NAMES[i]}`}
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center border transition-colors',
                    iconName === ICON_NAMES[i]
                      ? 'border-[var(--color-gold)] bg-[var(--surface-2)] text-[var(--text)]'
                      : 'border-[var(--border)] text-[var(--text-faint)] hover:text-[var(--text)]'
                  )}
                >
                  <Ic size={15} />
                </button>
              ))}
            </div>
          </FormField>
        </div>

        {/* live preview */}
        <div className="rounded-xl border border-[var(--border)] p-3 flex items-center gap-3" style={{ background: `${color}0d` }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}22`, color }}>
            <IconCmp size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{watch('name') || 'Account name'}</p>
            <p className="text-[0.7rem] text-[var(--text-faint)]">{watch('institution') || 'Provider'}</p>
          </div>
          <Money value={initial ? initial.balance : (Number(watch('balance')) || 0)} currency={watch('currency')} className="font-bold" />
        </div>
      </form>
    </Modal>
  )
}

/* ---------------- balance action modal (add / withdraw / adjust) ---------------- */

function AccountActionModal({ action, onClose, onSubmit }) {
  const { account, mode } = action || {}
  const isAdjust = mode === 'adjust'
  const isDeposit = mode === 'deposit'
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { amount: '', date: today(), description: '' },
  })
  const entered = Number(watch('amount')) || 0
  const overdraw = mode === 'withdraw' && entered > (account?.balance || 0)

  const titles = { deposit: 'Add Money', withdraw: 'Withdraw Money', adjust: 'Adjust Balance' }

  const submit = (data) => {
    const value = Number(data.amount)
    if (!(value >= 0)) return
    onSubmit({
      accountId: account.id,
      kind: mode,
      amount: value,
      newBalance: value,
      date: data.date,
      description: data.description || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={!!action}
      onClose={onClose}
      title={titles[mode]}
      subtitle={account ? `${account.name} — current balance ${formatCurrency(account.balance || 0, account.currency || 'BDT')}` : ''}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="account-action-form" className="btn btn-primary" disabled={overdraw}>
            {isAdjust ? 'Set balance' : 'Confirm'}
          </button>
        </>
      }
    >
      {account && (
        <form id="account-action-form" onSubmit={handleSubmit(submit)} className="space-y-4" key={`${account.id}-${mode}`}>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label={isAdjust ? 'New balance' : 'Amount'}
              required
              error={errors.amount?.message}
            >
              <TextInput
                type="number" min="0" step="0.01" placeholder="0.00" autoFocus
                {...register('amount', { required: 'Amount is required', min: { value: 0, message: 'Enter a valid amount' } })}
              />
            </FormField>
            <FormField label="Date" required error={errors.date?.message}>
              <TextInput type="date" {...register('date', { required: 'Date is required' })} />
            </FormField>
          </div>
          {overdraw && (
            <p className="error-text">Amount exceeds the current balance of {formatCurrency(account.balance || 0, account.currency || 'BDT')}.</p>
          )}
          <FormField label="Description" hint={isAdjust ? 'Recorded as a balance adjustment — not income or expense' : undefined}>
            <TextInput
              placeholder={isDeposit ? 'e.g. Cash deposit, top-up' : isAdjust ? 'e.g. Correcting counted cash' : 'e.g. Cash withdrawal, payment made'}
              {...register('description')}
            />
          </FormField>
        </form>
      )}
    </Modal>
  )
}

/* ---------------- transfer modal ---------------- */

function TransferModal({ open, onClose, accounts, onSubmit }) {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: { fromId: '', toId: '', amount: '', date: today(), description: '' },
  })

  useEffect(() => {
    if (open) reset({ fromId: '', toId: '', amount: '', date: today(), description: '' })
  }, [open, reset])
  const fromId = watch('fromId')
  const toId = watch('toId')
  const amount = Number(watch('amount')) || 0
  const from = accounts.find((a) => a.id === fromId)
  const to = accounts.find((a) => a.id === toId)
  const insufficient = from && amount > (from.balance || 0)

  const submit = (data) => {
    onSubmit({
      fromId: data.fromId,
      toId: data.toId,
      amount: Number(data.amount),
      date: data.date,
      description: data.description || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Transfer Between Accounts"
      subtitle="Internal transfer — does not count as income or expense"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="transfer-form" className="btn btn-primary" disabled={!from || !to || fromId === toId || !(amount > 0) || insufficient}>
            Transfer
          </button>
        </>
      }
    >
      <form id="transfer-form" onSubmit={handleSubmit(submit)} className="space-y-4" key={open ? 'open' : 'closed'}>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="From account" required error={errors.fromId?.message}>
            <SelectInput {...register('fromId', { required: 'Select source account' })}>
              <option value="">Select…</option>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance || 0, a.currency || 'BDT')})</option>)}
            </SelectInput>
          </FormField>
          <FormField label="To account" required error={errors.toId?.message}>
            <SelectInput {...register('toId', { required: 'Select destination account' })}>
              <option value="">Select…</option>
              {accounts.filter((a) => a.id !== fromId).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </SelectInput>
          </FormField>
        </div>
        {fromId && toId && fromId === toId && (
          <p className="error-text">Source and destination must be different accounts.</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Amount" required error={errors.amount?.message}>
            <TextInput
              type="number" min="0.01" step="0.01" placeholder="0.00" autoFocus
              {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: 'Enter a valid amount' } })}
            />
          </FormField>
          <FormField label="Date" required error={errors.date?.message}>
            <TextInput type="date" {...register('date', { required: 'Date is required' })} />
          </FormField>
        </div>
        {insufficient && (
          <p className="error-text">Insufficient balance in {from.name}.</p>
        )}
        {from && to && !insufficient && amount > 0 && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-3 text-xs text-[var(--text-soft)] space-y-1">
            <p>{from.name}: {formatCurrency(from.balance || 0, from.currency || 'BDT')} → {formatCurrency((from.balance || 0) - amount, from.currency || 'BDT')}</p>
            <p>{to.name}: {formatCurrency(to.balance || 0, to.currency || 'BDT')} → {formatCurrency((to.balance || 0) + amount, to.currency || 'BDT')}</p>
          </div>
        )}
        <FormField label="Note">
          <TextInput placeholder="e.g. Top-up Rocket from bKash" {...register('description')} />
        </FormField>
      </form>
    </Modal>
  )
}

/* ---------------- account history modal ---------------- */

function AccountHistoryModal({ account, accounts, onClose }) {
  const { db } = useStore()
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [kind, setKind] = useState('')

  const rows = useMemo(() => {
    if (!account) return []
    let list = historyRows(db.transactions, account.id)
    if (dateFrom) list = list.filter((r) => r.t.date >= dateFrom)
    if (dateTo) list = list.filter((r) => r.t.date <= dateTo)
    if (kind) list = list.filter((r) => r.kind === kind)
    return list
  }, [db.transactions, account, dateFrom, dateTo, kind])

  const meta = account ? accountMeta(account.type) : null
  const Icon = meta?.icon || Landmark

  return (
    <Modal
      open={!!account}
      onClose={onClose}
      title={account?.name || 'Account history'}
      subtitle={account ? `${meta?.label || account.type}${account.institution ? ` · ${account.institution}` : ''}` : ''}
      wide
      footer={<button className="btn btn-outline" onClick={onClose}>Close</button>}
    >
      {account && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${account.color || '#123d32'}1c`, color: account.color || '#123d32' }}>
              <Icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{account.name}</p>
              <p className="text-[0.7rem] text-[var(--text-faint)]">{account.description || 'No description'}</p>
            </div>
            <Money value={account.balance || 0} currency={account.currency || 'BDT'} className="text-lg font-bold" />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <TextInput type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="sm:w-40" aria-label="From date" />
            <TextInput type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="sm:w-40" aria-label="To date" />
            <SelectInput value={kind} onChange={(e) => setKind(e.target.value)} className="sm:w-44">
              <option value="">All transaction types</option>
              {Object.entries(KIND_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </SelectInput>
            {(dateFrom || dateTo || kind) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setDateFrom(''); setDateTo(''); setKind('') }}>Clear</button>
            )}
          </div>

          <div className="table-wrap max-h-[46vh] overflow-y-auto scrollbar-thin rounded-xl border border-[var(--border)]">
            <table className="table">
              <thead className="sticky top-0 bg-[var(--surface)]">
                <tr>
                  <th>Date</th><th>Type</th><th>Description</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Prev. Balance</th>
                  <th className="text-right">New Balance</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-[var(--text-faint)] py-8">No transactions match these filters.</td></tr>
                )}
                {rows.map(({ t, kind: k, dir, amount, prev, next }) => {
                  const counterparty = k === 'transfer_in'
                    ? accounts.find((a) => a.id === t.accountId)
                    : k === 'transfer_out'
                      ? accounts.find((a) => a.id === t.toAccountId)
                      : null
                  const desc = counterparty ? `${t.description} (${counterparty.name})` : t.description
                  return (
                    <tr key={`${t.id}-${k}`}>
                      <td className="whitespace-nowrap text-[var(--text-soft)]">{formatDate(t.date)}</td>
                      <td><Badge tone={dir === 'in' ? 'emerald' : dir === 'out' ? 'burgundy' : 'sand'}>{KIND_LABELS[k] || k}</Badge></td>
                      <td className="max-w-[200px] truncate" title={desc}>{desc}</td>
                      <td className="text-right whitespace-nowrap">
                        <Money
                          value={dir === 'in' ? amount : -amount}
                          sign
                          currency={t.currency || account.currency || 'BDT'}
                          className={cn('font-semibold', dir === 'in' ? 'text-[var(--color-success)]' : 'text-[var(--text)]')}
                        />
                      </td>
                      <td className="text-right whitespace-nowrap text-[var(--text-soft)]">
                        {prev == null ? '—' : formatCurrency(prev, account.currency || 'BDT')}
                      </td>
                      <td className="text-right whitespace-nowrap font-medium">
                        {next == null ? '—' : formatCurrency(next, account.currency || 'BDT')}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  )
}

/* ---------------- account card ---------------- */

function AccountCard({ account, onAction, onTransfer, onEdit, onHistory, onArchive, onRestore }) {
  const meta = accountMeta(account.type)
  const archived = isArchived(account)
  const IconName = account.icon
  const Icon = ACCOUNT_ICONS[ICON_NAMES.indexOf(IconName)] || meta.icon
  const color = account.color || meta.color

  return (
    <Card className={cn('p-4 card-hover flex flex-col', archived && 'opacity-70')}>
      <div className="flex items-start gap-2.5 mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}1c`, color }}>
          <Icon size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold truncate">{account.name}</p>
            {archived && <Badge tone="sand">Archived</Badge>}
          </div>
          <p className="text-[0.7rem] text-[var(--text-faint)] truncate">
            {meta.label}{account.institution ? ` · ${account.institution}` : ''}
          </p>
        </div>
      </div>

      <Money value={account.balance || 0} currency={account.currency || 'BDT'} className="text-xl font-bold" />
      {account.description && (
        <p className="text-[0.7rem] text-[var(--text-faint)] mt-1 line-clamp-2">{account.description}</p>
      )}

      {!archived && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          <button className="btn btn-outline btn-sm" onClick={() => onAction(account, 'deposit')}>
            <ArrowDownLeft size={13} /> Add
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => onAction(account, 'withdraw')}>
            <ArrowUpRight size={13} /> Withdraw
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => onTransfer(account)}>
            <ArrowLeftRight size={13} /> Transfer
          </button>
        </div>
      )}

      <div className="flex items-center gap-1 mt-3 pt-3 border-t border-[var(--border)]">
        <button className="btn btn-ghost btn-sm flex-1" onClick={() => onHistory(account)}>
          <History size={13} /> History
        </button>
        {!archived && (
          <>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onEdit(account)} aria-label="Edit account"><Pencil size={14} /></button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onAction(account, 'adjust')} aria-label="Adjust balance"><RotateCcw size={14} /></button>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onArchive(account)} aria-label="Archive account"><Archive size={14} /></button>
          </>
        )}
        {archived && (
          <button className="btn btn-ghost btn-sm" onClick={() => onRestore(account)}>
            <RotateCcw size={13} /> Restore
          </button>
        )}
      </div>
    </Card>
  )
}

/* ---------------- page ---------------- */

export function AccountsPage() {
  const { db, addAccount, updateAccount, setAccountStatus, recordAccountEntry, transferBetweenAccounts, toast } = useStore()

  const [formState, setFormState] = useState(null) // { mode: 'create' } | { mode: 'edit', account }
  const [action, setAction] = useState(null)       // { account, mode: 'deposit'|'withdraw'|'adjust' }
  const [transferOpen, setTransferOpen] = useState(false)
  const [historyFor, setHistoryFor] = useState(null)
  const [archiving, setArchiving] = useState(null)

  const personal = useMemo(() => db.accounts.filter((a) => a.scope === 'personal'), [db.accounts])
  const active = personal.filter((a) => !isArchived(a))
  const archived = personal.filter(isArchived)

  const totals = useMemo(() => {
    const groups = { cash: 0, bank: 0, mobile: 0 }
    active.forEach((a) => { groups[balanceGroup(a.type)] += Number(a.balance) || 0 })
    return { total: groups.cash + groups.bank + groups.mobile, ...groups }
  }, [active])

  const submitAccount = (data) => {
    if (formState?.mode === 'edit') {
      const { balance: _balance, ...patch } = data
      updateAccount(formState.account.id, patch)
      toast('Account updated')
    } else {
      addAccount(data)
      toast('Account created')
    }
  }

  const submitAction = ({ accountId, kind, amount, newBalance, date, description }) => {
    recordAccountEntry({ accountId, kind, amount, newBalance, date, description })
    toast(kind === 'deposit' ? 'Money added' : kind === 'withdraw' ? 'Money withdrawn' : 'Balance adjusted')
  }

  const submitTransfer = ({ fromId, toId, amount, date, description }) => {
    transferBetweenAccounts({ fromId, toId, amount, date, description })
    toast('Transfer completed')
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Personal Finance"
        title="Accounts & Wallets"
        subtitle="Manually managed accounts — cash, banks and mobile wallets like bKash, Rocket and Nagad. No bank linking needed."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setTransferOpen(true)} disabled={active.length < 2}>
              <ArrowLeftRight size={15} /> Transfer
            </button>
            <button className="btn btn-primary" onClick={() => setFormState({ mode: 'create' })}>
              <Plus size={15} /> Add Account
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Balance" value={totals.total} icon={Wallet} tone="heritage" sub={`${active.length} active account${active.length === 1 ? '' : 's'}`} />
        <StatCard label="Cash Balance" value={totals.cash} icon={Banknote} tone="gold" sub="Cash accounts" />
        <StatCard label="Bank Balance" value={totals.bank} icon={Landmark} tone="burgundy" sub="Bank & savings accounts" />
        <StatCard label="Mobile Banking" value={totals.mobile} icon={Smartphone} tone="light" sub="bKash, Rocket, Nagad…" />
      </div>

      {active.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wallet}
            title="No accounts yet"
            message="Create your first account — bKash, Rocket, Nagad, a bank account or cash in hand — and start tracking balances manually."
            action={<button className="btn btn-primary" onClick={() => setFormState({ mode: 'create' })}><Plus size={15} /> Add Account</button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {active.map((a) => (
            <AccountCard
              key={a.id}
              account={a}
              onAction={(acc, mode) => setAction({ account: acc, mode })}
              onTransfer={() => setTransferOpen(true)}
              onEdit={(acc) => setFormState({ mode: 'edit', account: acc })}
              onHistory={setHistoryFor}
              onArchive={setArchiving}
            />
          ))}
        </div>
      )}

      {archived.length > 0 && (
        <Card>
          <CardHeader title="Archived Accounts" subtitle="Hidden from totals — restore to reactivate" />
          <div className="px-5 pb-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {archived.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3 opacity-70">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${a.color || '#123d32'}1c`, color: a.color || '#123d32' }}>
                  {(() => { const I = ACCOUNT_ICONS[ICON_NAMES.indexOf(a.icon)] || accountMeta(a.type).icon; return <I size={15} /> })()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{a.name}</p>
                  <Money value={a.balance || 0} currency={a.currency || 'BDT'} className="text-xs" />
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => { setAccountStatus(a.id, 'active'); toast('Account restored') }}>
                  <RotateCcw size={13} /> Restore
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <AccountFormModal
        key={formState?.account?.id || (formState ? 'new' : 'closed')}
        open={!!formState}
        onClose={() => setFormState(null)}
        initial={formState?.mode === 'edit' ? formState.account : null}
        onSubmit={submitAccount}
      />

      {action && (
        <AccountActionModal
          action={action}
          onClose={() => setAction(null)}
          onSubmit={submitAction}
        />
      )}

      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        accounts={active}
        onSubmit={submitTransfer}
      />

      <AccountHistoryModal
        key={historyFor?.id || 'closed'}
        account={historyFor}
        accounts={personal}
        onClose={() => setHistoryFor(null)}
      />

      <ConfirmDialog
        open={!!archiving}
        onClose={() => setArchiving(null)}
        onConfirm={() => { setAccountStatus(archiving.id, 'archived'); toast('Account archived', 'info') }}
        title="Archive account?"
        message={`"${archiving?.name}" will be hidden from totals and balance actions. Its history is preserved and it can be restored anytime.`}
        confirmLabel="Archive"
      />
    </div>
  )
}

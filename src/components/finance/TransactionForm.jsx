import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Modal } from '../common/Modal'
import { FormField, TextInput, SelectInput } from '../forms/FormField'
import { useStore } from '../../context/AppContext'
import { categories, methods } from '../../data/transactions'
import { formatDate } from '../../utils/format'

const today = () => formatDate(new Date(), 'yyyy-MM-dd')

export function TransactionForm({ open, onClose, onSubmit, initial, mode = 'expense', fixedScope }) {
  const { db, toast } = useStore()
  const isIncome = mode === 'income'

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      date: today(), description: '', category: '', amount: '', method: 'bkash',
      accountId: '', businessId: '', scope: fixedScope || 'personal', type: isIncome ? 'income' : 'expense',
    },
  })

  const scope = watch('scope')

  useEffect(() => {
    if (open) {
      reset({
        date: initial?.date ? formatDate(initial.date, 'yyyy-MM-dd') : today(),
        description: initial?.description || '',
        category: initial?.category || '',
        amount: initial?.amount ?? '',
        method: initial?.method || 'bkash',
        accountId: initial?.accountId || '',
        businessId: initial?.businessId || db.businesses[0]?.id || '',
        scope: fixedScope || initial?.scope || 'personal',
        type: isIncome ? 'income' : 'expense',
      })
    }
  }, [open, initial, reset, db.businesses, fixedScope, isIncome])

  const catOptions = scope === 'business'
    ? (isIncome ? categories.businessIncome : ['Inventory Purchase', 'Salaries', 'Rent & Utilities', 'Logistics', 'Marketing', 'Miscellaneous'])
    : (isIncome ? categories.income : categories.expense.filter((c) => !['Inventory Purchase', 'Salaries', 'Rent & Utilities', 'Logistics', 'Marketing'].includes(c)))

  const accounts = db.accounts.filter((a) => a.status !== 'archived' && (!scope || a.scope === scope || !a.scope))

  const submit = (data) => {
    const amount = Number(data.amount)
    if (!amount || amount <= 0) return
    onSubmit({
      ...data,
      amount,
      type: isIncome ? 'income' : 'expense',
      scope,
      businessId: scope === 'business' ? data.businessId : undefined,
    })
    toast(isIncome ? 'Income recorded' : 'Expense recorded')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit Entry' : isIncome ? 'Add Income' : 'Add Expense'}
      subtitle="Saved to your local demo ledger"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="txn-form" className="btn btn-primary">{initial ? 'Save changes' : 'Add entry'}</button>
        </>
      }
    >
      <form id="txn-form" onSubmit={handleSubmit(submit)} className="space-y-4">
        {!fixedScope && (
          <FormField label="Scope">
            <div className="grid grid-cols-2 gap-2">
              {['personal', 'business'].map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setValue('scope', s)}
                  className={`btn ${scope === s ? 'btn-primary' : 'btn-outline'}`}
                >
                  {s === 'personal' ? 'Personal' : 'Business'}
                </button>
              ))}
            </div>
          </FormField>
        )}

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Date" required error={errors.date?.message}>
            <TextInput type="date" {...register('date', { required: 'Date is required' })} />
          </FormField>
          <FormField label="Amount" required error={errors.amount?.message}>
            <TextInput
              type="number" min="1" step="0.01" placeholder="0.00"
              {...register('amount', { required: 'Amount is required', min: { value: 1, message: 'Enter a valid amount' } })}
            />
          </FormField>
        </div>

        <FormField label="Description" required error={errors.description?.message}>
          <TextInput placeholder={isIncome ? 'e.g. Salary credit, client payment' : 'e.g. Groceries, fuel, rent'}
            {...register('description', { required: 'Description is required' })} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Category" required error={errors.category?.message}>
            <SelectInput {...register('category', { required: 'Pick a category' })}>
              <option value="">Select…</option>
              {catOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
          </FormField>
          <FormField label="Payment method">
            <SelectInput {...register('method')}>
              {methods.map((m) => <option key={m} value={m} className="capitalize">{m}</option>)}
            </SelectInput>
          </FormField>
        </div>

        {scope === 'business' && (
          <FormField label="Business">
            <SelectInput {...register('businessId')}>
              {db.businesses.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </SelectInput>
          </FormField>
        )}

        <FormField label="Account">
          <SelectInput {...register('accountId')}>
            <option value="">Unassigned</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </SelectInput>
        </FormField>
      </form>
    </Modal>
  )
}

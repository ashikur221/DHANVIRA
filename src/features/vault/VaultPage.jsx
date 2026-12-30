import { useEffect, useMemo, useState } from 'react'
import {
  ShieldCheck, Lock, Plus, Pencil, Trash2, Copy, Eye, EyeOff,
  Smartphone, Landmark, CreditCard, StickyNote, MoreHorizontal, KeyRound,
} from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { FormField, TextInput, SelectInput, TextArea } from '../../components/forms/FormField'
import { SearchInput } from '../../components/common/SearchInput'
import { useStore } from '../../context/AppContext'
import {
  vaultExists, isUnlocked, setupVault, unlockVault, readSecrets, saveSecrets,
  changeVaultPin, lockVault, resetVault,
} from '../../utils/vaultCrypto'
import { uid } from '../../utils/format'
import { cn } from '../../utils/cn'

const CATEGORIES = [
  { value: 'mobile_banking', label: 'Mobile Banking', hint: 'bKash · Rocket · Nagad', icon: Smartphone },
  { value: 'bank', label: 'Bank Account', hint: 'DBBL · City Bank · BRAC…', icon: Landmark },
  { value: 'card', label: 'Card', hint: 'Debit / credit card', icon: CreditCard },
  { value: 'note', label: 'Secure Note', hint: 'PINs, codes, reminders', icon: StickyNote },
  { value: 'other', label: 'Other', hint: 'Anything sensitive', icon: MoreHorizontal },
]
const catMeta = (v) => CATEGORIES.find((c) => c.value === v) || CATEGORIES[CATEGORIES.length - 1]

const PIN_RE = /^\d{4,}$/

/* ---------------- PIN screens ---------------- */

function PinInput({ value, onChange, placeholder = 'Enter master PIN', autoFocus = true, error }) {
  return (
    <TextInput
      type="password"
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
      autoFocus={autoFocus}
      className={cn('text-center text-lg tracking-[0.4em]', error && 'input-error')}
    />
  )
}

function LockScreen({ onUnlock }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (pin.length < 4 || busy) return
    setBusy(true); setError('')
    try {
      const secrets = await unlockVault(pin)
      onUnlock(secrets)
    } catch {
      setError('Incorrect PIN')
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="max-w-md mx-auto p-8 text-center fade-up">
      <div className="w-14 h-14 rounded-2xl bg-[var(--color-heritage)] text-[#f0ead8] flex items-center justify-center mx-auto mb-4">
        <Lock size={24} />
      </div>
      <h2 className="font-display text-2xl font-semibold">Vault Locked</h2>
      <p className="text-sm text-[var(--text-soft)] mt-1 mb-5">
        Enter your master PIN to reveal stored credentials. The vault stays encrypted on this device.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <PinInput value={pin} onChange={setPin} error={!!error} />
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary w-full" disabled={pin.length < 4 || busy}>
          {busy ? 'Unlocking…' : 'Unlock Vault'}
        </button>
      </form>
      <button className="btn btn-ghost btn-sm mt-4 text-[var(--text-faint)]" onClick={() => setConfirmReset(true)}>
        Forgot PIN? Reset vault
      </button>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => { resetVault(); window.location.reload() }}
        title="Reset vault?"
        message="This permanently deletes all stored secrets. This cannot be undone."
        confirmLabel="Erase vault"
        danger
      />
    </Card>
  )
}

function SetupScreen({ onSetup }) {
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!PIN_RE.test(pin)) return setError('PIN must be at least 4 digits')
    if (pin !== confirm) return setError('PINs do not match')
    setBusy(true)
    try {
      await setupVault(pin)
      onSetup([])
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="max-w-md mx-auto p-8 text-center fade-up">
      <div className="w-14 h-14 rounded-2xl bg-[var(--color-heritage)] text-[#f0ead8] flex items-center justify-center mx-auto mb-4">
        <ShieldCheck size={24} />
      </div>
      <h2 className="font-display text-2xl font-semibold">Create Vault PIN</h2>
      <p className="text-sm text-[var(--text-soft)] mt-1 mb-5">
        Your passwords and account secrets will be encrypted with AES-256-GCM. If you forget the PIN, the data cannot be recovered.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <PinInput value={pin} onChange={setPin} placeholder="New PIN (min 4 digits)" />
        <PinInput value={confirm} onChange={setConfirm} placeholder="Confirm PIN" autoFocus={false} />
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary w-full" disabled={pin.length < 4 || busy}>
          {busy ? 'Encrypting…' : 'Create vault'}
        </button>
      </form>
    </Card>
  )
}

/* ---------------- secret editor ---------------- */

function SecretForm({ initial, onClose, onSubmit }) {
  const [f, setF] = useState({
    label: initial?.label || '',
    category: initial?.category || 'mobile_banking',
    account: initial?.account || '',
    secret: initial?.secret || '',
    note: initial?.note || '',
  })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!f.label.trim()) return setError('Name is required')
    onSubmit({
      ...f,
      label: f.label.trim(),
      account: f.account || undefined,
      secret: f.secret || undefined,
      note: f.note || undefined,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? 'Edit Secret' : 'Add Secret'}
      subtitle="Stored encrypted in your local vault"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" form="secret-form" className="btn btn-primary">{initial ? 'Save' : 'Add secret'}</button>
        </>
      }
    >
      <form id="secret-form" onSubmit={submit} className="space-y-4">
        <FormField label="Name" required error={error}>
          <TextInput placeholder="e.g. bKash personal, DBBL salary a/c" value={f.label} onChange={set('label')} autoFocus />
        </FormField>
        <FormField label="Category">
          <SelectInput value={f.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </SelectInput>
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Account / username">
            <TextInput placeholder="01XXXXXXXXX / email" value={f.account} onChange={set('account')} />
          </FormField>
          <FormField label="Password / PIN / secret">
            <TextInput placeholder="••••••" value={f.secret} onChange={set('secret')} />
          </FormField>
        </div>
        <FormField label="Note">
          <TextArea placeholder="Optional — PIN hint, recovery codes, where it's used…" value={f.note} onChange={set('note')} />
        </FormField>
      </form>
    </Modal>
  )
}

function ChangePinModal({ secrets, onClose }) {
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!PIN_RE.test(pin)) return setError('New PIN must be at least 4 digits')
    if (pin !== confirm) return setError('PINs do not match')
    await changeVaultPin(pin, secrets)
    onClose()
  }

  return (
    <Modal open onClose={onClose} title="Change master PIN" footer={
      <><button className="btn btn-outline" onClick={onClose}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Update PIN</button></>
    }>
      <form onSubmit={submit} className="space-y-3">
        <FormField label="New PIN" required><PinInput value={pin} onChange={setPin} placeholder="New PIN" /></FormField>
        <FormField label="Confirm new PIN" required><PinInput value={confirm} onChange={setConfirm} placeholder="Confirm PIN" autoFocus={false} /></FormField>
        {error && <p className="error-text">{error}</p>}
      </form>
    </Modal>
  )
}

/* ---------------- secret card ---------------- */

function SecretCard({ secret, onEdit, onDelete }) {
  const [revealed, setRevealed] = useState(false)
  const meta = catMeta(secret.category)
  const Icon = meta.icon

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text) } catch { /* clipboard unavailable */ }
  }

  return (
    <Card className="p-4 card-hover">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--text-soft)]">
          <Icon size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold truncate">{secret.label}</p>
            <Badge tone="sand">{meta.label}</Badge>
          </div>
          {secret.account && <p className="text-[0.72rem] text-[var(--text-faint)] mt-0.5 truncate">{secret.account}</p>}
          {secret.secret && (
            <div className="flex items-center gap-2 mt-1.5">
              <code className="text-xs tnum bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-2 py-1">
                {revealed ? secret.secret : '•'.repeat(Math.min(12, secret.secret.length))}
              </code>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setRevealed((r) => !r)} aria-label={revealed ? 'Hide secret' : 'Reveal secret'}>
                {revealed ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => copy(secret.secret)} aria-label="Copy secret"><Copy size={13} /></button>
            </div>
          )}
          {secret.note && <p className="text-[0.7rem] text-[var(--text-faint)] mt-1.5 line-clamp-2">{secret.note}</p>}
        </div>
        <div className="flex flex-col gap-1 shrink-0">
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onEdit(secret)} aria-label="Edit"><Pencil size={14} /></button>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={() => onDelete(secret)} aria-label="Delete"><Trash2 size={14} /></button>
        </div>
      </div>
    </Card>
  )
}

/* ---------------- page ---------------- */

export function VaultPage() {
  const { toast } = useStore()
  const [phase, setPhase] = useState(() => (vaultExists() ? (isUnlocked() ? 'unlocked' : 'locked') : 'setup'))
  const [secrets, setSecrets] = useState([])
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('')
  const [form, setForm] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [changePin, setChangePin] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // reload secrets when returning to the page while the session is still unlocked
  useEffect(() => {
    if (phase !== 'unlocked' || loaded) return
    readSecrets().then((list) => { setSecrets(list); setLoaded(true) }).catch(() => setPhase('locked'))
  }, [phase, loaded])

  const persist = async (next) => {
    setSecrets(next)
    try { await saveSecrets(next) } catch { toast('Failed to save vault', 'error') }
  }

  const handleUnlock = (list) => { setSecrets(list); setPhase('unlocked') }
  const handleSetup = (list) => { setSecrets(list); setPhase('unlocked') }

  const handleLock = () => { lockVault(); setSecrets([]); setPhase('locked') }

  const filtered = useMemo(() => {
    let list = secrets
    if (cat) list = list.filter((s) => s.category === cat)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((s) =>
        s.label.toLowerCase().includes(q) ||
        (s.account || '').toLowerCase().includes(q) ||
        (s.note || '').toLowerCase().includes(q)
      )
    }
    return list
  }, [secrets, query, cat])

  const saveSecret = (data) => {
    if (form?.id) {
      persist(secrets.map((s) => (s.id === form.id ? { ...s, ...data } : s)))
      toast('Secret updated')
    } else {
      persist([{ id: uid(), createdAt: Date.now(), ...data }, ...secrets])
      toast('Secret added')
    }
    setForm(null)
  }

  if (phase === 'setup') {
    return (
      <div className="fade-up">
        <PageHeader eyebrow="Security" title="Secure Vault" subtitle="Encrypted storage for passwords, PINs and account credentials." />
        <SetupScreen onSetup={handleSetup} />
      </div>
    )
  }

  if (phase === 'locked') {
    return (
      <div className="fade-up">
        <PageHeader eyebrow="Security" title="Secure Vault" subtitle="Encrypted storage for passwords, PINs and account credentials." />
        <LockScreen onUnlock={handleUnlock} />
      </div>
    )
  }

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Security"
        title="Secure Vault"
        subtitle={`${secrets.length} secret${secrets.length === 1 ? '' : 's'} stored — AES-256-GCM encrypted, unlocked for this session only.`}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setChangePin(true)}>
              <KeyRound size={15} /> Change PIN
            </button>
            <button className="btn btn-outline" onClick={handleLock}>
              <Lock size={15} /> Lock
            </button>
            <button className="btn btn-primary" onClick={() => setForm({})}>
              <Plus size={15} /> Add Secret
            </button>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, account or note…" className="flex-1" />
        <SelectInput value={cat} onChange={(e) => setCat(e.target.value)} className="sm:w-52">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </SelectInput>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldCheck}
            title={secrets.length === 0 ? 'Vault is empty' : 'No matches'}
            message={secrets.length === 0
              ? 'Store bKash, Nagad, bank and card credentials here — encrypted on this device.'
              : 'Try a different search or category.'}
            action={secrets.length === 0 ? <button className="btn btn-primary" onClick={() => setForm({})}><Plus size={15} /> Add Secret</button> : undefined}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <SecretCard
              key={s.id}
              secret={s}
              onEdit={(item) => setForm(item)}
              onDelete={setDeleting}
            />
          ))}
        </div>
      )}

      {form && (
        <SecretForm
          initial={form.id ? form : null}
          onClose={() => setForm(null)}
          onSubmit={saveSecret}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => { persist(secrets.filter((s) => s.id !== deleting.id)); toast('Secret deleted', 'info') }}
        title="Delete secret?"
        message={`"${deleting?.label}" will be permanently removed from the vault.`}
        confirmLabel="Delete"
        danger
      />

      {changePin && (
        <ChangePinModal secrets={secrets} onClose={() => { setChangePin(false); toast('Vault PIN updated') }} />
      )}
    </div>
  )
}

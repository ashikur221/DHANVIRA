import { useMemo, useState } from 'react'
import { Printer, Plus, BookOpenText, Users, Truck, Banknote, ScrollText } from 'lucide-react'
import { PageHeader } from '../../components/common/PageHeader'
import { StatCard } from '../../components/common/StatCard'
import { Card, CardHeader } from '../../components/common/Card'
import { Modal } from '../../components/common/Modal'
import { FormField, TextInput, SelectInput } from '../../components/forms/FormField'
import { Badge } from '../../components/common/Badge'
import { Money } from '../../components/common/Money'
import { SearchInput } from '../../components/common/SearchInput'
import { EmptyState } from '../../components/common/EmptyState'
import { useStore } from '../../context/AppContext'
import { formatCurrency, formatDate } from '../../utils/format'
import { partyLedger, partyBalance } from '../../data/bahi'
import { sum } from '../../utils/calc'
import { cn } from '../../utils/cn'

const today = () => new Date().toISOString().slice(0, 10)

export function BahiKhata() {
  const { db, settings, addItem, toast } = useStore()
  const [tab, setTab] = useState('parties') // parties | register | cashbook
  const [partyId, setPartyId] = useState('')
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [f, setF] = useState({ partyId: '', date: today(), particulars: '', debit: '', credit: '' })

  const customers = db.customers
  const suppliers = db.suppliers
  const parties = [...customers, ...suppliers]

  const receivables = sum(customers.map((c) => partyBalance(db.ledgerEntries, c.id, 'customer')), Math.abs)
  const payables = sum(suppliers.map((s) => partyBalance(db.ledgerEntries, s.id, 'supplier')), Math.abs)
  const cashBal = db.cashbookEntries.reduce((s, e) => s + e.debit - e.credit, 0)

  const selectedParty = parties.find((p) => p.id === partyId)
  const ledger = useMemo(() => (partyId ? partyLedger(db.ledgerEntries, partyId) : []), [db.ledgerEntries, partyId])
  const closing = ledger.length ? ledger[ledger.length - 1].balance : 0

  const register = useMemo(() => {
    let list = [...db.ledgerEntries]
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((e) => e.particulars.toLowerCase().includes(q) || e.partyName.toLowerCase().includes(q))
    }
    return list.sort((a, b) => b.date.localeCompare(a.date))
  }, [db.ledgerEntries, query])

  const cashbook = [...db.cashbookEntries].sort((a, b) => b.date.localeCompare(a.date))
  const cbBal = cashbook.reduce((s, e) => s + e.debit - e.credit, 0)

  const filteredParties = parties.filter((p) =>
    !query || p.name.toLowerCase().includes(query.toLowerCase())
  )

  const saveEntry = () => {
    const party = parties.find((p) => p.id === f.partyId)
    const debit = Number(f.debit) || 0
    const credit = Number(f.credit) || 0
    if (!party || (!debit && !credit) || (debit && credit)) { toast('Enter exactly one of debit or credit', 'error'); return }
    if (!f.particulars.trim()) { toast('Particulars required', 'error'); return }
    addItem('ledgerEntries', {
      date: f.date, partyId: party.id, partyName: party.name, partyType: party.type,
      particulars: f.particulars, debit, credit,
    })
    toast('Ledger entry posted')
    setFormOpen(false)
    setF({ partyId: '', date: today(), particulars: '', debit: '', credit: '' })
    if (!partyId) setPartyId(party.id)
  }

  const tabs = [
    { key: 'parties', label: 'Party Ledgers', icon: Users },
    { key: 'register', label: 'Daily Register', icon: ScrollText },
    { key: 'cashbook', label: 'Cashbook', icon: Banknote },
  ]

  return (
    <div className="space-y-5 fade-up">
      <PageHeader
        eyebrow="Signature Module"
        title="Bahi Khata"
        subtitle="The merchant's ledger, reborn — every debit and credit, party-wise."
        actions={
          <>
            <button className="btn btn-outline no-print" onClick={() => window.print()}><Printer size={15} /> Print</button>
            <button className="btn btn-primary no-print" onClick={() => { setF({ ...f, partyId: partyId || parties[0]?.id || '' }); setFormOpen(true) }}>
              <Plus size={15} /> Post Entry
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Receivables" value={receivables} icon={Users} tone="heritage" sub="Customers owe you" />
        <StatCard label="Payables" value={payables} icon={Truck} tone="burgundy" sub="You owe suppliers" />
        <StatCard label="Cashbook Balance" value={cashBal} icon={Banknote} tone="gold" />
        <StatCard label="Ledger Entries" value={db.ledgerEntries.length} icon={BookOpenText} tone="light" sub="All parties" />
      </div>

      {/* party strip */}
      <Card className="p-4">
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
          <button
            onClick={() => setPartyId('')}
            className={cn('btn btn-sm whitespace-nowrap', !partyId ? 'btn-primary' : 'btn-outline')}
          >
            All Parties
          </button>
          {parties.map((p) => {
            const bal = partyBalance(db.ledgerEntries, p.id, p.type)
            return (
              <button
                key={p.id}
                onClick={() => { setPartyId(p.id); setTab('parties') }}
                className={cn('btn btn-sm whitespace-nowrap', partyId === p.id ? 'btn-primary' : 'btn-outline')}
              >
                {p.name} · <Money value={Math.abs(bal)} className="tnum" />
              </button>
            )
          })}
        </div>
      </Card>

      {/* tabs */}
      <div className="flex gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-1 w-fit no-print">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn('flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors',
              tab === key ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)] hover:text-[var(--text)]')}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === 'parties' && (
        <Card className="ornament-frame overflow-hidden">
          <CardHeader
            title={selectedParty ? `Ledger — ${selectedParty.name}` : 'Party Balances'}
            subtitle={selectedParty
              ? `${selectedParty.type === 'customer' ? 'Receivable' : 'Payable'} statement`
              : 'Outstanding position per party'}
          />
          {selectedParty ? (
            <LedgerTable rows={ledger} partyType={selectedParty.type} closing={closing} />
          ) : (
            <>
              <div className="px-4 pb-2 no-print"><SearchInput value={query} onChange={setQuery} placeholder="Filter parties…" className="max-w-xs" /></div>
              <div className="table-wrap">
                <table className="table ledger">
                  <thead>
                    <tr className="row-head">
                      <th>Party</th><th>Type</th><th>Business</th><th className="text-right">Debit</th><th className="text-right">Credit</th><th className="text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParties.map((p) => {
                      const rows = partyLedger(db.ledgerEntries, p.id)
                      const d = sum(rows, (r) => r.debit)
                      const c = sum(rows, (r) => r.credit)
                      const bal = rows.length ? rows[rows.length - 1].balance : 0
                      return (
                        <tr key={p.id} className="cursor-pointer" onClick={() => setPartyId(p.id)}>
                          <td className="font-semibold text-[var(--color-heritage)] dark:text-[#9fd8c4]">{p.name}</td>
                          <td><Badge tone={p.type === 'customer' ? 'emerald' : 'blue'}>{p.type}</Badge></td>
                          <td className="text-[var(--text-soft)]">{db.businesses.find((b) => b.id === p.businessId)?.name || '—'}</td>
                          <td className="text-right debit tnum">{d ? formatCurrency(d, settings.currency) : '—'}</td>
                          <td className="text-right credit tnum">{c ? formatCurrency(c, settings.currency) : '—'}</td>
                          <td className="text-right tnum font-bold">{formatCurrency(Math.abs(bal), settings.currency)} {bal > 0 ? (p.type === 'customer' ? 'Dr' : 'Cr') : ''}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      )}

      {tab === 'register' && (
        <Card className="ornament-frame overflow-hidden">
          <CardHeader title="Daily Transaction Register" subtitle="Every debit & credit, latest first" />
          <div className="px-4 pb-2 no-print"><SearchInput value={query} onChange={setQuery} placeholder="Search particulars or party…" className="max-w-xs" /></div>
          <div className="table-wrap">
            <table className="table ledger">
              <thead>
                <tr className="row-head"><th>Date</th><th>Party</th><th>Particulars</th><th className="text-right">Debit</th><th className="text-right">Credit</th></tr>
              </thead>
              <tbody>
                {register.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{formatDate(e.date)}</td>
                    <td className="font-medium">{e.partyName}</td>
                    <td className="text-[var(--text-soft)]">{e.particulars}</td>
                    <td className="text-right debit tnum">{e.debit ? formatCurrency(e.debit, settings.currency) : '—'}</td>
                    <td className="text-right credit tnum">{e.credit ? formatCurrency(e.credit, settings.currency) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'cashbook' && (
        <Card className="ornament-frame overflow-hidden">
          <CardHeader title="Cashbook" subtitle={`Running balance: ${formatCurrency(cbBal, settings.currency)}`} />
          <div className="table-wrap">
            <table className="table ledger">
              <thead>
                <tr className="row-head"><th>Date</th><th>Particulars</th><th className="text-right">Receipt (Dr)</th><th className="text-right">Payment (Cr)</th></tr>
              </thead>
              <tbody>
                {cashbook.map((e) => (
                  <tr key={e.id}>
                    <td className="whitespace-nowrap">{formatDate(e.date)}</td>
                    <td>{e.particulars}</td>
                    <td className="text-right debit tnum">{e.debit ? formatCurrency(e.debit, settings.currency) : '—'}</td>
                    <td className="text-right credit tnum">{e.credit ? formatCurrency(e.credit, settings.currency) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* post entry modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Post Ledger Entry" subtitle="Adds a debit or credit to a party's khata" footer={
        <><button className="btn btn-outline" onClick={() => setFormOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={saveEntry}>Post entry</button></>
      }>
        <div className="space-y-3">
          <FormField label="Party" required>
            <SelectInput value={f.partyId} onChange={(e) => setF({ ...f, partyId: e.target.value })}>
              <option value="">Select party…</option>
              <optgroup label="Customers">
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </optgroup>
              <optgroup label="Suppliers">
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </optgroup>
            </SelectInput>
          </FormField>
          <FormField label="Date"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></FormField>
          <FormField label="Particulars" required><TextInput value={f.particulars} onChange={(e) => setF({ ...f, particulars: e.target.value })} placeholder="e.g. Credit sale — silk lot" /></FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Debit"><TextInput type="number" min="0" value={f.debit} onChange={(e) => setF({ ...f, debit: e.target.value, credit: f.debit ? '' : f.credit })} placeholder="0" /></FormField>
            <FormField label="Credit"><TextInput type="number" min="0" value={f.credit} onChange={(e) => setF({ ...f, credit: e.target.value, debit: f.credit ? '' : f.debit })} placeholder="0" /></FormField>
          </div>
          <p className="text-[0.7rem] text-[var(--text-faint)]">Customers: debit raises receivable, credit is a receipt. Suppliers: credit raises payable, debit is a payment.</p>
        </div>
      </Modal>
    </div>
  )
}

function LedgerTable({ rows, partyType, closing }) {
  if (rows.length === 0) return <EmptyState title="No entries" message="Post an entry to begin this ledger." />
  const isCust = partyType === 'customer'
  return (
    <div className="table-wrap">
      <table className="table ledger">
        <thead>
          <tr className="row-head">
            <th>Date</th><th>Particulars</th>
            <th className="text-right">{isCust ? 'Debit (Sales)' : 'Credit (Purchases)'}</th>
            <th className="text-right">{isCust ? 'Credit (Receipts)' : 'Debit (Payments)'}</th>
            <th className="text-right">Running Balance</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id}>
              <td className="whitespace-nowrap">{formatDate(e.date)}</td>
              <td>{e.particulars}</td>
              <td className="text-right debit tnum">{e.debit ? formatCurrency(e.debit, settings.currency) : '—'}</td>
              <td className="text-right credit tnum">{e.credit ? formatCurrency(e.credit, settings.currency) : '—'}</td>
              <td className="text-right tnum font-semibold">{formatCurrency(Math.abs(e.balance), settings.currency)} {e.balance >= 0 ? (isCust ? 'Dr' : 'Cr') : '—'}</td>
            </tr>
          ))}
          <tr className="row-head">
            <td colSpan={4} className="text-right font-bold">Closing Balance</td>
            <td className="text-right tnum font-bold">{formatCurrency(Math.abs(closing), settings.currency)} {closing >= 0 ? (isCust ? 'Dr' : 'Cr') : ''}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

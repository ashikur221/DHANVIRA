// Bahi Khata ledger entries.
// Customer ledger: debit = sale on credit (receivable ↑), credit = payment/settlement.
// Supplier ledger: credit = purchase on credit (payable ↑), debit = payment made.
// Balance sign: customers → positive = receivable; suppliers → positive = payable.

const E = (id, date, partyId, partyName, partyType, particulars, debit = 0, credit = 0) => ({
  id, date, partyId, partyName, partyType, particulars, debit, credit,
})

export const ledgerEntries = [
  // ---- customers (receivables) ----
  E('le-01', '2026-10-05', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Credit sale — silk & cotton fabrics', 45000),
  E('le-02', '2026-10-28', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Payment received — UPI', 0, 30000),
  E('le-03', '2026-11-12', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Credit sale — festive collection', 52000),
  E('le-04', '2026-11-30', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Payment received — bank transfer', 0, 40000),
  E('le-05', '2026-12-10', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Credit sale — wedding bulk order', 48000),

  E('le-06', '2026-10-08', 'cust-2', 'Veena Kumari Boutique', 'customer', 'Credit sale — boutique restock', 22000),
  E('le-07', '2026-11-05', 'cust-2', 'Veena Kumari Boutique', 'customer', 'Payment received — cash', 0, 18000),
  E('le-08', '2026-12-08', 'cust-2', 'Veena Kumari Boutique', 'customer', 'Credit sale — daily wear range', 26000),

  E('le-09', '2026-10-15', 'cust-3', 'Abdul Rahim Traders', 'customer', 'Credit sale — wholesale lot', 60000),
  E('le-10', '2026-11-20', 'cust-3', 'Abdul Rahim Traders', 'customer', 'Payment received — cheque cleared', 0, 60000),
  E('le-11', '2026-12-05', 'cust-3', 'Abdul Rahim Traders', 'customer', 'Credit sale — winter collection', 35000),

  E('le-12', '2026-10-22', 'cust-4', 'Santosh Gupta & Sons', 'customer', 'Credit sale — Kota order', 18000),
  E('le-13', '2026-12-18', 'cust-4', 'Santosh Gupta & Sons', 'customer', 'Credit sale — additional pieces', 12000),

  E('le-14', '2026-11-08', 'cust-5', 'Meena Rathore', 'customer', 'Credit sale — ethnic wear', 20000),
  E('le-15', '2026-12-20', 'cust-5', 'Meena Rathore', 'customer', 'Credit sale — gift pieces', 8000),

  E('le-16', '2026-10-10', 'cust-6', 'Hari Om Provision Store', 'customer', 'Credit sale — pulses lot', 28000),
  E('le-17', '2026-11-15', 'cust-6', 'Hari Om Provision Store', 'customer', 'Payment received — UPI', 0, 28000),
  E('le-18', '2026-12-12', 'cust-6', 'Hari Om Provision Store', 'customer', 'Credit sale — millets', 22000),

  E('le-19', '2026-10-18', 'cust-7', 'Ganga Naturals', 'customer', 'Credit sale — spice blends', 45000),
  E('le-20', '2026-11-25', 'cust-7', 'Ganga Naturals', 'customer', 'Part payment received', 0, 20000),
  E('le-21', '2026-12-08', 'cust-7', 'Ganga Naturals', 'customer', 'Credit sale — organic grains', 38000),

  E('le-22', '2026-11-05', 'cust-8', 'Devendra Singh Kirana', 'customer', 'Credit sale — grocery staples', 18000),
  E('le-23', '2026-12-15', 'cust-8', 'Devendra Singh Kirana', 'customer', 'Credit sale — pulses restock', 9000),

  // ---- suppliers (payables) ----
  E('le-24', '2026-10-06', 'supp-1', 'Mumbai Textiles Mill', 'supplier', 'Purchase — silk fabric lot', 0, 85000),
  E('le-25', '2026-10-30', 'supp-1', 'Mumbai Textiles Mill', 'supplier', 'Payment made — NEFT', 60000),
  E('le-26', '2026-11-14', 'supp-1', 'Mumbai Textiles Mill', 'supplier', 'Purchase — cotton blend', 0, 72000),
  E('le-27', '2026-12-10', 'supp-1', 'Mumbai Textiles Mill', 'supplier', 'Part payment made', 50000),

  E('le-28', '2026-10-20', 'supp-2', 'Surya Cotton Agency', 'supplier', 'Purchase — cotton shirting', 0, 40000),
  E('le-29', '2026-11-18', 'supp-2', 'Surya Cotton Agency', 'supplier', 'Purchase — georgette rolls', 0, 35000),
  E('le-30', '2026-12-05', 'supp-2', 'Surya Cotton Agency', 'supplier', 'Payment made — UPI', 40000),

  E('le-31', '2026-11-02', 'supp-6', 'Marwar Wool & Dhurrie House', 'supplier', 'Purchase — wool dhurries', 0, 28000),
  E('le-32', '2026-12-12', 'supp-6', 'Marwar Wool & Dhurrie House', 'supplier', 'Purchase — dhurrie restock', 0, 15000),

  E('le-33', '2026-10-08', 'supp-3', 'Jodhpur Farmers Coop', 'supplier', 'Purchase — toor dal lot', 0, 55000),
  E('le-34', '2026-11-10', 'supp-3', 'Jodhpur Farmers Coop', 'supplier', 'Payment made — bank transfer', 55000),
  E('le-35', '2026-12-06', 'supp-3', 'Jodhpur Farmers Coop', 'supplier', 'Purchase — chana lot', 0, 48000),

  E('le-36', '2026-10-25', 'supp-4', 'Aravali Seeds & Supplies', 'supplier', 'Purchase — seed & inputs', 0, 30000),
  E('le-37', '2026-11-22', 'supp-4', 'Aravali Seeds & Supplies', 'supplier', 'Purchase — fertilizer lot', 0, 22000),
  E('le-38', '2026-12-15', 'supp-4', 'Aravali Seeds & Supplies', 'supplier', 'Part payment made', 20000),

  E('le-39', '2026-11-08', 'supp-5', 'National Logistics Ltd', 'supplier', 'Freight — Jaipur–Delhi', 0, 18000),
  E('le-40', '2026-12-02', 'supp-5', 'National Logistics Ltd', 'supplier', 'Freight — Jodhpur–Jaipur', 0, 14000),
  E('le-41', '2026-12-19', 'supp-5', 'National Logistics Ltd', 'supplier', 'Payment made — UPI', 18000),

  // opening balances (brought forward)
  E('le-42', '2026-09-30', 'cust-1', 'Ramesh Chand Jain', 'customer', 'Opening balance b/f', 62000),
  E('le-43', '2026-09-30', 'cust-3', 'Abdul Rahim Traders', 'customer', 'Opening balance b/f', 45000),
  E('le-44', '2026-09-30', 'cust-6', 'Hari Om Provision Store', 'customer', 'Opening balance b/f', 28000),
  E('le-45', '2026-09-30', 'cust-7', 'Ganga Naturals', 'customer', 'Opening balance b/f', 32000),
  E('le-46', '2026-09-30', 'supp-1', 'Mumbai Textiles Mill', 'supplier', 'Opening balance b/f', 0, 95000),
  E('le-47', '2026-09-30', 'supp-3', 'Jodhpur Farmers Coop', 'supplier', 'Opening balance b/f', 0, 42000),
]

// expected totals (verify): customers Dr−Cr, suppliers Cr−Dr
export const cashbookEntries = [
  { id: 'cb-1', date: '2026-12-01', particulars: 'Opening cash balance', debit: 38500, credit: 0 },
  { id: 'cb-2', date: '2026-12-05', particulars: 'Business drawings — both ventures', debit: 140000, credit: 0 },
  { id: 'cb-3', date: '2026-12-06', particulars: 'Weekly groceries — More', debit: 0, credit: 6400 },
  { id: 'cb-4', date: '2026-12-08', particulars: 'Utilities — electricity & water', debit: 0, credit: 2920 },
  { id: 'cb-5', date: '2026-12-10', particulars: 'SIP — Parag Parikh Flexi Cap', debit: 0, credit: 25000 },
  { id: 'cb-6', date: '2026-12-11', particulars: 'Health insurance top-up', debit: 0, credit: 8200 },
  { id: 'cb-7', date: '2026-12-15', particulars: 'Home loan EMI — HDFC', debit: 0, credit: 38500 },
  { id: 'cb-8', date: '2026-12-16', particulars: 'Family dinner — Heritage', debit: 0, credit: 3200 },
  { id: 'cb-9', date: '2026-12-20', particulars: 'Gift for parents — anniversary', debit: 0, credit: 18000 },
  { id: 'cb-10', date: '2026-12-24', particulars: 'Interest credit — savings a/c', debit: 2100, credit: 0 },
]

export function partyLedger(entries, partyId) {
  const rows = entries
    .filter((e) => e.partyId === partyId)
    .sort((a, b) => a.date.localeCompare(b.date))
  let bal = 0
  return rows.map((e) => {
    const isCustomer = e.partyType === 'customer'
    // customers: debit increases receivable; suppliers: credit increases payable
    bal += isCustomer ? e.debit - e.credit : e.credit - e.debit
    return { ...e, balance: bal }
  })
}

export function partyBalance(entries, partyId) {
  const rows = partyLedger(entries, partyId)
  return rows.length ? rows[rows.length - 1].balance : 0
}

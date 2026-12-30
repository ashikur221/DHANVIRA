const tones = {
  emerald: 'badge-emerald',
  gold: 'badge-gold',
  burgundy: 'badge-burgundy',
  amber: 'badge-amber',
  blue: 'badge-blue',
  sand: 'badge-sand',
}

export function Badge({ tone = 'sand', children, className = '' }) {
  return <span className={`badge ${tones[tone] || tones.sand} ${className}`}>{children}</span>
}

const categoryTones = {
  income: 'emerald',
  Salary: 'emerald', 'Business Drawings': 'emerald', Interest: 'emerald',
  'Rental Income': 'emerald', Gifts: 'emerald', 'Other Income': 'emerald',
  'Sales — Retail': 'emerald', 'Sales — Wholesale': 'emerald', 'Service Income': 'emerald',
  Groceries: 'gold', Dining: 'gold', Shopping: 'gold',
  Transport: 'blue', Utilities: 'blue', Education: 'blue', Health: 'blue',
  Entertainment: 'amber', 'Religious': 'amber',
  EMI: 'burgundy', Rent: 'burgundy', Insurance: 'burgundy',
  'Inventory Purchase': 'burgundy', Salaries: 'burgundy', 'Rent & Utilities': 'burgundy',
  Logistics: 'burgundy', Marketing: 'burgundy', 'Miscellaneous': 'sand', Investments: 'amber',
  Deposit: 'emerald', Transfer: 'blue', Withdrawal: 'amber', 'Balance Adjustment': 'sand',
}

export function CategoryBadge({ category }) {
  return <Badge tone={categoryTones[category] || 'sand'}>{category}</Badge>
}

const statusTones = {
  active: 'emerald', paid: 'emerald', settled: 'emerald', completed: 'emerald',
  pending: 'amber', due: 'amber', partial: 'amber',
  overdue: 'burgundy', failed: 'burgundy',
  cancelled: 'sand', inactive: 'sand',
}

export function StatusBadge({ status, label }) {
  return <Badge tone={statusTones[status] || 'sand'}>{label || status}</Badge>
}

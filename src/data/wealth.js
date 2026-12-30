// Assets & liabilities. estimated = true for non-cash valuations.
export const assets = [
  // personal
  { id: 'ast-1', name: 'Cash & Bank Balances', category: 'Cash & Bank', scope: 'personal', value: 648550, estimated: false, dynamic: 'personalAccounts', note: 'Live — synced from Accounts & Wallets' },
  { id: 'ast-2', name: 'Fixed Deposits', category: 'Bank Deposits', scope: 'personal', value: 300000, estimated: false },
  { id: 'ast-3', name: 'Gold & Jewellery', category: 'Gold & Jewellery', scope: 'personal', value: 450000, estimated: true, note: 'Family ornaments, estimated at current rates' },
  { id: 'ast-4', name: 'Residential Property — Gulshan, Dhaka', category: 'Property', scope: 'personal', value: 6200000, estimated: true },
  { id: 'ast-5', name: 'SUV — Hyundai Creta', category: 'Vehicle', scope: 'personal', value: 420000, estimated: true },
  { id: 'ast-6', name: 'Investments — Mutual Funds & Stocks', category: 'Investments', scope: 'personal', value: 280000, estimated: true },
  // business
  { id: 'ast-7', name: 'Sharma Textiles — Inventory', category: 'Business Inventory', scope: 'business', businessId: 'biz-sharma', value: 520000, estimated: true },
  { id: 'ast-8', name: 'Sharma Textiles — Equipment & Fixtures', category: 'Business Equipment', scope: 'business', businessId: 'biz-sharma', value: 320000, estimated: true },
  { id: 'ast-9', name: 'Sharma Textiles — Receivables', category: 'Receivables', scope: 'business', businessId: 'biz-sharma', value: 305000, estimated: false },
  { id: 'ast-10', name: 'Sharma Textiles — Bank Balance', category: 'Business Cash', scope: 'business', businessId: 'biz-sharma', value: 120000, estimated: false, dynamic: 'businessAccounts' },
  { id: 'ast-11', name: 'Padma Agro — Inventory', category: 'Business Inventory', scope: 'business', businessId: 'biz-agro', value: 240000, estimated: true },
  { id: 'ast-12', name: 'Padma Agro — Equipment', category: 'Business Equipment', scope: 'business', businessId: 'biz-agro', value: 140000, estimated: true },
  { id: 'ast-13', name: 'Padma Agro — Receivables', category: 'Receivables', scope: 'business', businessId: 'biz-agro', value: 172000, estimated: false },
  { id: 'ast-14', name: 'Padma Agro — Bank Balance', category: 'Business Cash', scope: 'business', businessId: 'biz-agro', value: 60000, estimated: false, dynamic: 'businessAccounts' },
]

export const liabilities = [
  { id: 'lia-1', name: 'Home Loan — DBBL', category: 'Home Loan', scope: 'personal', value: 1800000, note: 'EMI ৳38,500 / month' },
  { id: 'lia-2', name: 'Personal Loan — City Bank', category: 'Personal Loan', scope: 'personal', value: 120000 },
  { id: 'lia-3', name: 'Credit Card Outstanding', category: 'Credit Card', scope: 'personal', value: 45000 },
  { id: 'lia-4', name: 'Sharma Textiles — Working Capital Loan', category: 'Business Loan', scope: 'business', businessId: 'biz-sharma', value: 300000 },
  { id: 'lia-5', name: 'Sharma Textiles — Supplier Payables', category: 'Payables', scope: 'business', businessId: 'biz-sharma', value: 234000 },
  { id: 'lia-6', name: 'Padma Agro — Agri Loan', category: 'Business Loan', scope: 'business', businessId: 'biz-agro', value: 180000 },
  { id: 'lia-7', name: 'Padma Agro — Supplier Payables', category: 'Payables', scope: 'business', businessId: 'biz-agro', value: 122000 },
]

export const assetCategories = ['Cash & Bank', 'Bank Deposits', 'Property', 'Land', 'Gold & Jewellery', 'Vehicle', 'Investments', 'Business Inventory', 'Business Equipment', 'Receivables', 'Business Cash', 'Other Assets']
export const liabilityCategories = ['Home Loan', 'Personal Loan', 'Business Loan', 'Borrowings', 'Credit Card', 'Payables', 'Other Liabilities']

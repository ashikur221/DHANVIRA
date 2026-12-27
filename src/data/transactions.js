// Demo transactions. Amounts in INR.
// type: 'income' | 'expense' | 'transfer'
// scope: 'personal' | 'business'

const T = (id, date, description, category, amount, type, scope, extra = {}) => ({
  id, date, description, category, amount, type, scope, ...extra,
})

const txns = []
let n = 0
const add = (...args) => txns.push(T(`txn-${++n}`, ...args))

// ---------- recurring: salary ----------
const salaryMonths = ['2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01', '2026-11-01', '2026-12-01']
salaryMonths.forEach((d) =>
  add(d, 'Salary — Heritage Retail Group', 'Salary', 160000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
)
// ---------- recurring: business drawings ----------
add('2026-07-05', 'Business drawings — Sharma Textiles', 'Business Drawings', 120000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-08-05', 'Business drawings — Sharma Textiles', 'Business Drawings', 110000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-09-05', 'Business drawings — Marwar Agro', 'Business Drawings', 90000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-10-05', 'Business drawings — both ventures', 'Business Drawings', 135000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-11-05', 'Business drawings — both ventures', 'Business Drawings', 130000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-12-05', 'Business drawings — both ventures', 'Business Drawings', 140000, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })

// ---------- recurring personal expenses ----------
const rentMonths = ['2026-07-03', '2026-08-03', '2026-09-03', '2026-10-03', '2026-11-03', '2026-12-03']
rentMonths.forEach((d) =>
  add(d, 'House rent — Vaishali Nagar', 'Rent', 22000, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
)
const utilMonths = ['2026-07-08', '2026-08-08', '2026-09-08', '2026-10-08', '2026-11-08', '2026-12-08']
utilMonths.forEach((d, i) =>
  add(d, 'Electricity & water bill', 'Utilities', 2800 + i * 120, 'expense', 'personal', { method: 'upi', accountId: 'acc-hdfc' })
)
const sipMonths = ['2026-07-10', '2026-08-10', '2026-09-10', '2026-10-10', '2026-11-10', '2026-12-10']
sipMonths.forEach((d) =>
  add(d, 'SIP — Parag Parikh Flexi Cap', 'Investments', 25000, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
)
const emiMonths = ['2026-07-15', '2026-08-15', '2026-09-15', '2026-10-15', '2026-11-15', '2026-12-15']
emiMonths.forEach((d) =>
  add(d, 'Home loan EMI — HDFC', 'EMI', 38500, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
)
const netMonths = ['2026-07-02', '2026-08-02', '2026-09-02', '2026-10-02', '2026-11-02', '2026-12-02']
netMonths.forEach((d) =>
  add(d, 'Broadband & DTH recharge', 'Utilities', 1499, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
)

// ---------- hand-written personal ----------
add('2026-07-06', 'Weekly groceries — More Supermarket', 'Groceries', 6400, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-07-11', 'Fuel — HP Petrol Pump', 'Transport', 2400, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-07-14', 'Dinner — Jaipur Adda', 'Dining', 1850, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-07-18', 'School fees — term 1', 'Education', 42000, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
add('2026-07-22', 'Medicine — Apollo Pharmacy', 'Health', 2350, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-07-26', 'Clothing — Ratan Market', 'Shopping', 8900, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-08-02', 'Groceries — More Supermarket', 'Groceries', 7100, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-08-07', 'Cab — airport drop', 'Transport', 1650, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-08-12', 'Birthday gift — niece', 'Shopping', 5000, 'expense', 'personal', { method: 'cash', accountId: 'acc-cash' })
add('2026-08-15', 'Movie night + dinner', 'Entertainment', 1400, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-08-20', 'Health checkup — city hospital', 'Health', 3500, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-08-24', 'Interest on FD maturity', 'Interest', 9750, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-08-28', 'Diwali prep — sweets & decor', 'Shopping', 12000, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-09-06', 'Groceries — More Supermarket', 'Groceries', 6900, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-09-09', 'Car servicing', 'Transport', 4200, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
add('2026-09-13', 'Weekend trip — Pushkar stay', 'Entertainment', 9800, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-09-16', 'Tuition — maths batch', 'Education', 6000, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-09-23', 'Mobile & laptop repair', 'Utilities', 2600, 'expense', 'personal', { method: 'cash', accountId: 'acc-cash' })
add('2026-09-27', 'Festival clothes', 'Shopping', 11500, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-10-06', 'Groceries — More Supermarket', 'Groceries', 7200, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-10-10', 'Laptop EMI top-up purchase', 'Shopping', 18000, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-10-13', 'Dentist appointment', 'Health', 2800, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-10-18', 'Sister’s wedding contribution', 'Gifts', 25000, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
add('2026-10-24', 'Household items — Vishal Mega Mart', 'Shopping', 6400, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-11-07', 'Groceries — More Supermarket', 'Groceries', 6800, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-11-12', 'Insurance premium — term plan', 'Insurance', 14500, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc', recurring: true })
add('2026-11-15', 'Puja & offerings', 'Religious', 3000, 'expense', 'personal', { method: 'cash', accountId: 'acc-cash' })
add('2026-11-19', 'Spectacles + lenses', 'Health', 3900, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-11-24', 'Weekend getaway — Udaipur', 'Entertainment', 16500, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-12-04', 'Groceries — More Supermarket', 'Groceries', 7400, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-12-07', 'Christmas prep shopping', 'Shopping', 5200, 'expense', 'personal', { method: 'upi', accountId: 'acc-paytm' })
add('2026-12-11', 'Annual health insurance top-up', 'Insurance', 8200, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
add('2026-12-16', 'Family dinner — Heritage', 'Dining', 3200, 'expense', 'personal', { method: 'card', accountId: 'acc-icici' })
add('2026-12-20', 'Gift for parents — anniversary', 'Shopping', 18000, 'expense', 'personal', { method: 'bank', accountId: 'acc-hdfc' })
add('2026-12-24', 'Interest credit — savings a/c', 'Interest', 2100, 'income', 'personal', { method: 'bank', accountId: 'acc-hdfc' })

// ---------- business: Sharma Textiles ----------
const sharma = 'biz-sharma'
add('2026-07-08', 'Retail sales — walk-in & phone orders', 'Sales — Retail', 385000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-07-12', 'Saree stock purchase — Mumbai Textiles', 'Inventory Purchase', 95000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-07-15', 'Sales — bulk order Veena Boutique', 'Sales — Retail', 62000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-07-18', 'Shop rent — Johari Bazaar', 'Rent & Utilities', 45000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })
add('2026-07-20', 'Sales — fabric wholesale', 'Sales — Retail', 54000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-07-25', 'Sales assistant salary', 'Salaries', 28000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })
add('2026-07-28', 'Packaging & tags', 'Miscellaneous', 6500, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-09', 'Retail sales — festive push', 'Sales — Retail', 412000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-14', 'Saree stock purchase — Surya Cotton', 'Inventory Purchase', 78000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-16', 'Sales — bulk order Ramesh Jain', 'Sales — Retail', 48000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-19', 'Delivery & porter charges', 'Logistics', 3200, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-22', 'Instagram ad campaign', 'Marketing', 15000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-08-26', 'Sales — wedding season orders', 'Sales — Retail', 88500, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-09-10', 'Retail sales', 'Sales — Retail', 398000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-09-13', 'Dhurrie stock — Marwar Wool House', 'Inventory Purchase', 42000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-09-16', 'Sales — bulk order Santosh Gupta', 'Sales — Retail', 36000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-09-20', 'Electricity & shop misc', 'Rent & Utilities', 6800, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })
add('2026-09-24', 'Sales — retail counter', 'Sales — Retail', 52500, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-10-11', 'Retail sales — Diwali collection', 'Sales — Retail', 445000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-10-15', 'Fabric purchase — festive restock', 'Inventory Purchase', 110000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-10-19', 'Sales — bulk order Abdul Rahim', 'Sales — Retail', 59000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-10-23', 'Sales assistant salary', 'Salaries', 28000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })
add('2026-10-27', 'Tailor measurement kit + repairs', 'Miscellaneous', 5400, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-11-12', 'Retail sales — winter wear push', 'Sales — Retail', 468000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-11-16', 'Saree purchase — Surya Cotton', 'Inventory Purchase', 86000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-11-20', 'Sales — bulk order Meena Rathore', 'Sales — Retail', 27000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-11-25', 'Freight — Jaipur–Delhi route', 'Logistics', 4800, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-11-28', 'Sales — retail counter', 'Sales — Retail', 61200, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-12-09', 'Retail sales — wedding season', 'Sales — Retail', 495000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-12-13', 'Inventory purchase — silk blend', 'Inventory Purchase', 74000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-12-17', 'Sales — bulk order Ramesh Chand Jain', 'Sales — Retail', 66000, 'income', 'business', { businessId: sharma, accountId: 'acc-sharma' })
add('2026-12-21', 'Sales assistant salary', 'Salaries', 28000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })
add('2026-12-24', 'Shop rent — Johari Bazaar', 'Rent & Utilities', 45000, 'expense', 'business', { businessId: sharma, accountId: 'acc-sharma', recurring: true })

// ---------- business: Marwar Agro ----------
const agro = 'biz-agro'
add('2026-07-10', 'Pulse lot sale — Hari Om Provision', 'Sales — Wholesale', 120000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-07-14', 'Procurement — toor dal lot', 'Inventory Purchase', 85000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-07-19', 'Spice mix sale — Ganga Naturals', 'Sales — Wholesale', 64000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-07-22', 'Warehouse rent — Sardarpura', 'Rent & Utilities', 30000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro', recurring: true })
add('2026-07-27', 'Sales — millet bulk order', 'Sales — Wholesale', 88000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-08-11', 'Pulse lot sale', 'Sales — Wholesale', 135000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-08-15', 'Procurement — chana & moong', 'Inventory Purchase', 92000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-08-21', 'Warehouse helper salary', 'Salaries', 18000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro', recurring: true })
add('2026-08-26', 'Sales — spice blend order', 'Sales — Wholesale', 71000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-09-12', 'Pulse lot sale — Devendra Kirana', 'Sales — Wholesale', 96000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-09-16', 'Procurement — seasonal pulses', 'Inventory Purchase', 78000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-09-19', 'Transport — Jodhpur to Jaipur', 'Logistics', 9500, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-09-25', 'Sales — export sample order', 'Sales — Wholesale', 54000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-10-13', 'Pulse lot sale', 'Sales — Wholesale', 142000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-10-17', 'Procurement — toor dal lot', 'Inventory Purchase', 88000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-10-21', 'Godown electricity & misc', 'Rent & Utilities', 4200, 'expense', 'business', { businessId: agro, accountId: 'acc-agro', recurring: true })
add('2026-10-28', 'Sales — bulk spices order', 'Sales — Wholesale', 83000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-11-14', 'Pulse lot sale — Hari Om', 'Sales — Wholesale', 118000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-11-18', 'Procurement — chana lot', 'Inventory Purchase', 86000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-11-23', 'Warehouse helper salary', 'Salaries', 18000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro', recurring: true })
add('2026-11-27', 'Sales — millet & grains', 'Sales — Wholesale', 77000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-12-10', 'Pulse lot sale', 'Sales — Wholesale', 156000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-12-14', 'Procurement — winter pulses', 'Inventory Purchase', 94000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-12-18', 'Transport — Jodhpur to Delhi', 'Logistics', 11000, 'expense', 'business', { businessId: agro, accountId: 'acc-agro' })
add('2026-12-22', 'Sales — year-end bulk order', 'Sales — Wholesale', 92000, 'income', 'business', { businessId: agro, accountId: 'acc-agro' })

export const transactions = txns.sort((a, b) => b.date.localeCompare(a.date))

export const categories = {
  income: ['Salary', 'Business Drawings', 'Interest', 'Rental Income', 'Gifts', 'Other Income'],
  expense: [
    'Groceries', 'Dining', 'Transport', 'Utilities', 'Shopping', 'Health',
    'Education', 'Entertainment', 'EMI', 'Rent', 'Insurance', 'Gifts', 'Religious',
    'Investments', 'Inventory Purchase', 'Salaries', 'Rent & Utilities',
    'Logistics', 'Marketing', 'Miscellaneous',
  ],
  businessIncome: ['Sales — Retail', 'Sales — Wholesale', 'Service Income'],
}

export const methods = ['cash', 'upi', 'card', 'bank', 'cheque']

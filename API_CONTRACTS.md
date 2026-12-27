# DHANVIRA — Future API Contract (Frontend → Backend)

The frontend is complete and backend-free. All data currently lives in a centralized
demo store (`src/context/AppContext.jsx`) persisted to `localStorage`, shaped exactly
like the REST resources below. When the backend is built, swap the store's data
source for these endpoints — no UI rewrites needed.

Base URL (proposed): `/api/v1` · Auth: JWT bearer token · All money fields are integers in INR minor units (paise) or decimal rupees — pick one and keep it consistent.

## Conventions

- List endpoints support `?search=`, `?from=`, `?to=`, `?scope=personal|business`, `?businessId=`, `?page=`, `?pageSize=`, `?sort=`.
- Every financial mutation returns the updated entity; list endpoints return `{ items, total, page, pageSize }`.
- Errors: `{ error: { code, message } }` with proper HTTP status.

## Resources

### Auth & Profile
| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/login` | Demo login (replace with real IdP later) |
| GET/PATCH | `/me` | Profile settings (name, email, currency, dateFormat, language, theme) |

### Transactions (personal + business cashbook entries)
| Method | Path | Purpose |
|---|---|---|
| GET | `/transactions?type=income|expense&scope=` | Ledger lists (search/filter/sort/pagination already implemented client-side) |
| POST | `/transactions` | Add income/expense (`TransactionForm` payload) |
| PATCH | `/transactions/:id` | Edit entry |
| DELETE | `/transactions/:id` | Delete entry |

### Accounts
| Method | Path | Purpose |
|---|---|---|
| GET | `/accounts` | Cash/bank/wallet balances |
| POST | `/accounts/link` | Future: link real bank/wallet (currently a stub toast) |

### Businesses
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/businesses` | List / create venture |
| GET/PATCH/DELETE | `/businesses/:id` | Detail / update / archive |

### Parties (customers & suppliers)
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/customers`, `/suppliers` | Party CRUD |
| GET/PATCH/DELETE | `/customers/:id`, `/suppliers/:id` | Party detail / ledger |
| GET | `/customers/:id/ledger`, `/suppliers/:id/ledger` | Running-balance statement (currently computed from `ledgerEntries`) |

### Bahi Khata ledger
| Method | Path | Purpose |
|---|---|---|
| GET | `/ledger?partyId=&from=&to=` | Party statement / daily register |
| POST | `/ledger` | Post debit/credit entry |
| GET | `/ledger/cashbook` | Cashbook entries |

### Wealth
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/assets`, `/liabilities` | CRUD (`estimated` flag for non-verified valuations) |
| GET | `/wealth/summary` | Net worth, allocation, history |

### Planning
| Method | Path | Purpose |
|---|---|---|
| GET/POST/PATCH/DELETE | `/budgets` | Monthly category budgets |
| GET/POST/PATCH/DELETE | `/goals` | Savings goals + contributions (`POST /goals/:id/contribute`) |

### Reports
| Method | Path | Purpose |
|---|---|---|
| GET | `/reports/:type?from=&to=` | `daily weekly monthly yearly income expense pnl cashflow balancesheet networth assets liabilities` |
| GET | `/reports/:type/export?format=csv` | CSV export (currently client-side) |

### Family
| Method | Path | Purpose |
|---|---|---|
| GET/POST/PATCH/DELETE | `/family/members` | Member profiles |
| GET | `/family/activity` | Shared activity feed |

### Notifications
| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications?unread=` | Alert center |
| PATCH | `/notifications/:id/read`, `/notifications/read-all` | Read state |

## Frontend integration notes

- `useStore()` in `src/context/AppContext.jsx` is the single seam: replace its
  `db` source with API calls (React Query / SWR recommended) — components already
  consume a normalized `db` object.
- `useFinance()` holds all aggregation logic; keep it client-side or mirror it
  server-side for report endpoints.
- Demo-only affordances to gate behind flags later: "Export demo data", "Reset
  demo data", "Demo environment" labels.

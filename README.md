# DHANVIRA — The Art of Managing Wealth

A premium, heritage-inspired **frontend-only** financial management platform demo.
Traditional Bahi Khata discipline meets modern fintech clarity.

> Demo environment — all data is realistic mock content stored in `localStorage`. No backend, no real transactions.

## Stack

React 19 · Vite · JavaScript (JSX) · Tailwind CSS v4 · React Router · Recharts · React Hook Form · date-fns · Lucide icons

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm run lint     # oxlint
npm run preview  # serve the production build
```

## Architecture

```
src/
  app/           router + App shell
  components/    layout (sidebar/topbar/mobile nav), common UI, forms, charts, finance widgets
  context/       AppContext — demo store (localStorage), theme, toasts, settings
  data/          centralized demo dataset (transactions, ledger, parties, wealth, goals…)
  features/      dashboard, personal, business, bahi-khata, wealth, savings, reports, family, alerts, settings
  hooks/         useFinance — shared financial calculations
  utils/         formatting + aggregation helpers
```

All financial figures derive from the demo dataset via `useFinance()` and ledger helpers, so screens stay consistent.

## Backend integration

The app is frontend-only by design. `src/context/AppContext.jsx` is the single data seam — swap its `localStorage`-backed store for the REST endpoints documented in [`API_CONTRACTS.md`](./API_CONTRACTS.md) when the backend lands. No UI rewrites required.

## Modules

Overview dashboard · Personal finance (income/expenses/accounts/budgets) · Business finance (2 ventures, sales, purchases, customers, suppliers, receivables/payables, P&L) · Bahi Khata (party ledgers, daily register, cashbook, print view) · Wealth management (assets/liabilities CRUD) · Savings goals · Reports & analytics (12 report types, CSV export, print) · Family management · Smart alerts · Settings (theme, currency, language, demo reset)

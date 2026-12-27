import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { Dashboard } from '../features/dashboard/Dashboard'
import { PersonalOverview, IncomePage, ExpensesPage, AccountsPage, BudgetsPage } from '../features/personal/pages'
import { BusinessOverview, BusinessesPage, SalesPage, PurchasesPage, BusinessReportsPage } from '../features/business/pages'
import { CustomersPage, SuppliersPage, ReceivablesPage, PayablesPage } from '../features/business/parties'
import { BahiKhata } from '../features/bahi-khata/BahiKhata'
import { WealthPage } from '../features/wealth/WealthPage'
import { SavingsPage } from '../features/savings/SavingsPage'
import { ReportsPage } from '../features/reports/ReportsPage'
import { FamilyPage } from '../features/family/FamilyPage'
import { AlertsPage } from '../features/alerts/AlertsPage'
import { SettingsPage } from '../features/settings/SettingsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'personal', element: <PersonalOverview /> },
      { path: 'personal/income', element: <IncomePage /> },
      { path: 'personal/expenses', element: <ExpensesPage /> },
      { path: 'personal/accounts', element: <AccountsPage /> },
      { path: 'personal/budgets', element: <BudgetsPage /> },
      { path: 'business', element: <BusinessOverview /> },
      { path: 'business/businesses', element: <BusinessesPage /> },
      { path: 'business/sales', element: <SalesPage /> },
      { path: 'business/purchases', element: <PurchasesPage /> },
      { path: 'business/customers', element: <CustomersPage /> },
      { path: 'business/suppliers', element: <SuppliersPage /> },
      { path: 'business/receivables', element: <ReceivablesPage /> },
      { path: 'business/payables', element: <PayablesPage /> },
      { path: 'business/reports', element: <BusinessReportsPage /> },
      { path: 'bahi-khata', element: <BahiKhata /> },
      { path: 'wealth', element: <WealthPage /> },
      { path: 'savings', element: <SavingsPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'family', element: <FamilyPage /> },
      { path: 'alerts', element: <AlertsPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

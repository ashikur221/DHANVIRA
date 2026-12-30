import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { transactions } from '../data/transactions'
import { accounts } from '../data/accounts'
import { businesses } from '../data/businesses'
import { customers, suppliers } from '../data/parties'
import { ledgerEntries, cashbookEntries } from '../data/bahi'
import { assets, liabilities } from '../data/wealth'
import { budgets, goals } from '../data/planning'
import { notifications } from '../data/notifications'
import { familyMembers, familyActivity, familyBudgets } from '../data/family'
import { tasks } from '../data/tasks'
import { uid } from '../utils/format'
import { api, getSession } from '../api/client'

const DB_KEY = 'dhanvira-db-v3'

const defaults = {
  transactions,
  accounts,
  businesses,
  customers,
  suppliers,
  ledgerEntries,
  cashbookEntries,
  assets,
  liabilities,
  budgets,
  goals,
  notifications,
  familyMembers,
  familyActivity,
  familyBudgets,
  tasks,
  settings: {
    profileName: 'Ashikur Rahman',
    email: 'ashikur@dhanvira.demo',
    currency: 'BDT',
    dateFormat: 'dd MMM yyyy',
    language: 'bn',
    theme: 'light',
  },
}

// Assets whose value is derived live from account balances instead of a static figure.
const DYNAMIC_ASSETS = {
  'ast-1': 'personalAccounts',
  'ast-10': 'businessAccounts',
  'ast-14': 'businessAccounts',
}

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    const merged = { ...defaults, ...parsed, settings: { ...defaults.settings, ...(parsed.settings || {}) } }
    // migrate: tag account-linked assets stored by older versions
    if (Array.isArray(merged.assets)) {
      merged.assets = merged.assets.map((a) =>
        DYNAMIC_ASSETS[a.id] && !a.dynamic ? { ...a, dynamic: DYNAMIC_ASSETS[a.id] } : a
      )
    }
    if (!Array.isArray(merged.tasks)) merged.tasks = defaults.tasks
    return merged
  } catch {
    return defaults
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDB)
  const [session, setSession] = useState(() => (api.enabled ? getSession() : null))
  const [authReady, setAuthReady] = useState(!api.enabled)
  const hydratedRef = useRef(false)
  const [toasts, setToasts] = useState([])
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch {
      /* storage full/unavailable — demo continues in memory */
    }
  }, [db])

  // theme
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', db.settings.theme === 'dark')
    root.classList.toggle('lang-bn', db.settings.language === 'bn')
  }, [db.settings.theme, db.settings.language])

  const pushToast = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])

  const toast = useCallback(
    (message, type = 'success') => pushToast(message, type),
    [pushToast]
  )

  const updateSettings = useCallback((patch) => {
    setDb((d) => ({ ...d, settings: { ...d.settings, ...patch } }))
  }, [])

  const addItem = useCallback((collection, item) => {
    setDb((d) => ({ ...d, [collection]: [{ id: uid(), ...item }, ...d[collection]] }))
    return true
  }, [])

  const updateItem = useCallback((collection, id, patch) => {
    setDb((d) => ({
      ...d,
      [collection]: d[collection].map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }))
  }, [])

  const removeItem = useCallback((collection, id) => {
    setDb((d) => ({ ...d, [collection]: d[collection].filter((x) => x.id !== id) }))
  }, [])

  // ---- manual account management (Personal Finance → Accounts & Wallets) ----

  const addAccount = useCallback((data) => {
    setDb((d) => ({
      ...d,
      accounts: [{ id: uid(), scope: 'personal', status: 'active', ...data }, ...d.accounts],
    }))
  }, [])

  const updateAccount = useCallback((id, patch) => {
    updateItem('accounts', id, patch)
  }, [updateItem])

  const setAccountStatus = useCallback((id, status) => {
    updateItem('accounts', id, { status })
  }, [updateItem])

  // kind: 'deposit' | 'withdraw' | 'adjust' (adjust sets balance to `newBalance`)
  const recordAccountEntry = useCallback(({ accountId, kind, amount, newBalance, date, description }) => {
    setDb((d) => {
      const acc = d.accounts.find((a) => a.id === accountId)
      if (!acc) return d
      const previousBalance = Number(acc.balance) || 0
      const next =
        kind === 'adjust' ? Number(newBalance) || 0
        : kind === 'deposit' ? previousBalance + (Number(amount) || 0)
        : previousBalance - (Number(amount) || 0)
      const txn = {
        id: uid(),
        date,
        description: description || (kind === 'deposit' ? 'Money added' : kind === 'withdraw' ? 'Money withdrawn' : 'Balance adjusted'),
        category: kind === 'deposit' ? 'Deposit' : kind === 'withdraw' ? 'Withdrawal' : 'Balance Adjustment',
        amount: Math.abs(next - previousBalance),
        type: 'transfer',
        scope: 'personal',
        accountId,
        method: 'manual',
        accountTx: { kind, previousBalance, newBalance: next },
      }
      return {
        ...d,
        accounts: d.accounts.map((a) => (a.id === accountId ? { ...a, balance: next } : a)),
        transactions: [txn, ...d.transactions],
      }
    })
  }, [])

  const transferBetweenAccounts = useCallback(({ fromId, toId, amount, date, description }) => {
    setDb((d) => {
      const from = d.accounts.find((a) => a.id === fromId)
      const to = d.accounts.find((a) => a.id === toId)
      const amt = Number(amount)
      if (!from || !to || fromId === toId || !(amt > 0)) return d
      const fromPrev = Number(from.balance) || 0
      const toPrev = Number(to.balance) || 0
      const txn = {
        id: uid(),
        date,
        description: description || `Transfer to ${to.name}`,
        category: 'Transfer',
        amount: amt,
        type: 'transfer',
        scope: 'personal',
        accountId: fromId,
        toAccountId: toId,
        method: 'manual',
        accountTx: {
          kind: 'transfer',
          from: { accountId: fromId, previousBalance: fromPrev, newBalance: fromPrev - amt },
          to: { accountId: toId, previousBalance: toPrev, newBalance: toPrev + amt },
        },
      }
      return {
        ...d,
        accounts: d.accounts.map((a) =>
          a.id === fromId ? { ...a, balance: fromPrev - amt }
          : a.id === toId ? { ...a, balance: toPrev + amt }
          : a
        ),
        transactions: [txn, ...d.transactions],
      }
    })
  }, [])

  const resetDemo = useCallback(() => {
    localStorage.removeItem(DB_KEY)
    setDb(defaults)
  }, [])

  const markNotificationRead = useCallback((id) => {
    setDb((d) => ({
      ...d,
      notifications: d.notifications.map((x) => (x.id === id ? { ...x, read: true } : x)),
    }))
  }, [])

  // ---- backend sync (active only when VITE_API_URL is configured) ----

  const hydrateFromServer = useCallback(async () => {
    try {
      const server = await api.pullDb()
      setDb((prev) => ({
        ...defaults,
        ...prev,
        ...server,
        settings: { ...defaults.settings, ...(prev.settings || {}), ...(server.settings || {}) },
      }))
    } catch {
      /* offline or server down — keep local data */
    } finally {
      hydratedRef.current = true
      setAuthReady(true)
    }
  }, [])

  // initial auth + hydration
  useEffect(() => {
    if (!api.enabled) return
    const s = getSession()
    if (!s?.accessToken) { setAuthReady(true); return }
    setSession(s)
    api.me().then((u) => setSession((cur) => (cur ? { ...cur, user: u } : cur))).catch(() => {})
    hydrateFromServer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // debounced push of the whole db to the server
  useEffect(() => {
    if (!api.enabled || !session?.accessToken || !hydratedRef.current) return
    const t = setTimeout(() => { api.pushDb(db).catch(() => {}) }, 1200)
    return () => clearTimeout(t)
  }, [db, session?.accessToken])

  const login = useCallback(async (email, password) => {
    const user = await api.login(email, password)
    setSession(getSession())
    await hydrateFromServer()
    return user
  }, [hydrateFromServer])

  const register = useCallback(async (name, email, password) => {
    const user = await api.register(name, email, password)
    setSession(getSession())
    await hydrateFromServer()
    return user
  }, [hydrateFromServer])

  const logout = useCallback(async () => {
    await api.logout().catch(() => {})
    setSession(null)
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setDb((d) => ({ ...d, notifications: d.notifications.map((x) => ({ ...x, read: true })) }))
  }, [])

  const value = useMemo(
    () => ({
      db, addItem, updateItem, removeItem, resetDemo,
      addAccount, updateAccount, setAccountStatus, recordAccountEntry, transferBetweenAccounts,
      toast, toasts,
      settings: db.settings, updateSettings,
      theme: db.settings.theme,
      mobileNavOpen, setMobileNavOpen,
      sidebarCollapsed, setSidebarCollapsed,
      markNotificationRead, markAllNotificationsRead,
      session, authUser: session?.user || null, authReady, login, register, logout, apiEnabled: api.enabled,
      unreadCount: db.notifications.filter((n) => !n.read).length,
    }),
    [db, addItem, updateItem, removeItem, resetDemo, addAccount, updateAccount, setAccountStatus,
      recordAccountEntry, transferBetweenAccounts, toast, toasts, updateSettings,
      mobileNavOpen, sidebarCollapsed, markNotificationRead, markAllNotificationsRead,
      session, authReady, login, register, logout]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

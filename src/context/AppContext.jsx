import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { transactions } from '../data/transactions'
import { accounts } from '../data/accounts'
import { businesses } from '../data/businesses'
import { customers, suppliers } from '../data/parties'
import { ledgerEntries, cashbookEntries } from '../data/bahi'
import { assets, liabilities } from '../data/wealth'
import { budgets, goals } from '../data/planning'
import { notifications } from '../data/notifications'
import { familyMembers, familyActivity, familyBudgets } from '../data/family'
import { uid } from '../utils/format'

const DB_KEY = 'dhanvira-db-v1'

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
  settings: {
    profileName: 'Ashikur Rahman',
    email: 'ashikur@dhanvira.demo',
    currency: 'INR',
    dateFormat: 'dd MMM yyyy',
    language: 'en',
    theme: 'light',
  },
}

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    return { ...defaults, ...parsed, settings: { ...defaults.settings, ...(parsed.settings || {}) } }
  } catch {
    return defaults
  }
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDB)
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

  const markAllNotificationsRead = useCallback(() => {
    setDb((d) => ({ ...d, notifications: d.notifications.map((x) => ({ ...x, read: true })) }))
  }, [])

  const value = useMemo(
    () => ({
      db, addItem, updateItem, removeItem, resetDemo,
      toast, toasts,
      settings: db.settings, updateSettings,
      theme: db.settings.theme,
      mobileNavOpen, setMobileNavOpen,
      sidebarCollapsed, setSidebarCollapsed,
      markNotificationRead, markAllNotificationsRead,
      unreadCount: db.notifications.filter((n) => !n.read).length,
    }),
    [db, addItem, updateItem, removeItem, resetDemo, toast, toasts, updateSettings,
      mobileNavOpen, sidebarCollapsed, markNotificationRead, markAllNotificationsRead]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

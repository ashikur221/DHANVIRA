import { Outlet, Navigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar, MobileDrawer } from './Topbar'
import { MobileNav } from './MobileNav'
import { Toasts } from '../common/Toasts'
import { useStore } from '../../context/AppContext'

export function AppLayout() {
  const { apiEnabled, session, authReady } = useStore()
  if (apiEnabled && !authReady) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[var(--text-faint)]">Loading…</div>
  }
  if (apiEnabled && !session?.accessToken) {
    return <Navigate to="/login" replace />
  }
  return (
    <div className="min-h-screen flex">
      <Sidebar className="no-print" />
      <MobileDrawer />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <Toasts />
    </div>
  )
}

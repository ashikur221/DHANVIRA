import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar, MobileDrawer } from './Topbar'
import { MobileNav } from './MobileNav'
import { Toasts } from '../common/Toasts'

export function AppLayout() {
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

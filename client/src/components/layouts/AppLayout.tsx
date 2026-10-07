import { Outlet } from 'react-router'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1  min-w-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

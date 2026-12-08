import { useUserStore } from '@/store/user.store'
import { Link, useLocation } from 'react-router'
import {
  LayoutDashboard,
  BookOpen,
  Laptop,
  PieChart,
  Settings,
  Code,
} from 'lucide-react'
import { UserButton } from '@clerk/react'
export default function Sidebar() {
  const location = useLocation()
  const { mongoUser } = useUserStore()

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Courses', path: '/courses', icon: BookOpen },
    // { name: 'Playground', path: '/playground', icon: Laptop },
    // { name: 'Analytics', path: '/analytics', icon: PieChart },
    // { name: 'Settings', path: '/settings', icon: Settings },
  ]

  return (
    <aside className="w-18 md:w-56 bg-[#16161e] border-r border-[#2a2a35] flex flex-col items-center md:items-start px-3 py-5 shrink-0 h-screen sticky top-0 ">
      {/* logo */}
      <div className="flex items-center gap-3 mb-8 w-full pl-1 md:pl-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Code className="text-white font-bold text-lg hidden md:block" />
        </div>
        <span className="text-white font-bold text-lg hidden md:block">
          CodePath
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 w-fit space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path)
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${isActive ? 'text-white bg-indigo-600/20 border border-indigo-500/30' : 'text-gray-400 hover:text-white hover:bg-[#2a2a35]'}`}
            >
              <item.icon
                className={`w-5 h-5 ${isActive ? 'text-indigo-400' : ''}`}
              />
              <span className="hidden md:inline">{item.name}</span>
            </Link>
          )
        })}
      </nav>

      {/* User profile footer */}
      <div className="w-full border-t border-[#2a2a35] pt-4 mt-2 flex items-center gap-3 px-2 ">
        <div className="w-9 h-9 rounded-full bg-linear-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
          <UserButton />
        </div>
        <div className="hidden md:block flex-1 overflow-hidden">
          <p className="text-white text-sm leading-tight font-medium truncate">
            {mongoUser?.name || 'Loading...'}
          </p>
          <p className="text-gray-500 text-xs capitalize truncate">
            {mongoUser?.role || 'Student'}
          </p>
        </div>
      </div>
    </aside>
  )
}

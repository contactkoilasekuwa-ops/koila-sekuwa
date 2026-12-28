import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flame,
  FolderKanban,
  Home,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Palette,
  Settings,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useAuth } from '../lib/auth'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/homepage', label: 'Homepage', icon: Home },
  { to: '/admin/theme', label: 'Theme & Colours', icon: Palette },
  { to: '/admin/menu', label: 'Menu Items', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/popular', label: 'Popular Items', icon: Flame },
  { to: '/admin/about', label: 'About Us', icon: Info },
  { to: '/admin/locations', label: 'Locations', icon: MapPin },
  { to: '/admin/reviews', label: 'Customer Reviews', icon: Star },
  { to: '/admin/articles', label: 'Articles & Blogs', icon: FileText },
  { to: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { to: '/admin/offers', label: 'Offers', icon: BadgePercent },
  { to: '/admin/messages', label: 'Contact Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
]

export default function AdminLayout() {
  const { user, loading, signOut } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] text-sm font-semibold text-black">
        Checking session...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />
  }

  const handleLogout = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-[#F4F5F7] text-black">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-gray-200 bg-white transition-all duration-200 lg:flex ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
          {!collapsed && (
            <Link to="/admin" className="flex items-center gap-2.5">
              <img src="/logo.webp" alt="Koila Sekuwa" className="h-10 w-auto" />
              <span className="font-bold text-black">Admin</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="grid h-8 w-8 place-items-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-black"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#C80000] text-white'
                    : 'text-black hover:bg-[#FFD21F]/30'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[#C80000] hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
              <span className="flex items-center gap-2 font-bold text-black">
                <img src="/logo.webp" alt="Koila Sekuwa" className="h-9 w-auto" /> Admin
              </span>
              <button type="button" onClick={() => setMobileOpen(false)} className="p-1 text-black">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold ${
                      isActive ? 'bg-[#C80000] text-white' : 'text-black hover:bg-[#FFD21F]/30'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-gray-200 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[#C80000] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-gray-200 text-black"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="flex items-center gap-2 font-bold text-black"><img src="/logo.webp" alt="Koila Sekuwa" className="h-8 w-auto" /> Admin</span>
          <span className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

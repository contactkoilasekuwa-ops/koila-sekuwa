import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  FolderKanban,
  MapPin,
  MessageSquare,
  RefreshCw,
  Star,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbActivityLog } from '../../lib/siteStore'
import { AdminCard, AdminHeader } from '../AdminUI'

export default function DashboardPage() {
  const {
    dbReady,
    menuItems,
    categories,
    locations,
    reviews,
    happyMembers,
    articles,
    refresh,
  } = useSiteStore()
  const [unreadCount, setUnreadCount] = useState(0)
  const [logs, setLogs] = useState<DbActivityLog[]>([])
  const [loadingExtras, setLoadingExtras] = useState(true)

  const loadDashboardExtras = async () => {
    setLoadingExtras(true)
    try {
      const [msgRes, logRes] = await Promise.all([
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
        supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(10),
      ])
      if (!msgRes.error) setUnreadCount(msgRes.count ?? 0)
      if (!logRes.error && logRes.data) setLogs(logRes.data as DbActivityLog[])
    } finally {
      setLoadingExtras(false)
    }
  }

  useEffect(() => {
    loadDashboardExtras()
  }, [dbReady])

  const stats = [
    { label: 'Total Menu Items', value: menuItems.length, icon: UtensilsCrossed, to: '/admin/menu' },
    { label: 'Total Categories', value: categories.length, icon: FolderKanban, to: '/admin/categories' },
    { label: 'Total Locations', value: locations.length, icon: MapPin, to: '/admin/locations' },
    { label: 'Customer Reviews', value: reviews.length, icon: Star, to: '/admin/reviews' },
    { label: 'Happy Members', value: happyMembers.length, icon: Users, to: '/admin/happy-members' },
    { label: 'Total Articles', value: articles.length, icon: FileText, to: '/admin/articles' },
    { label: 'Unread Messages', value: unreadCount, icon: MessageSquare, to: '/admin/messages', highlight: unreadCount > 0 },
  ]

  return (
    <div>
      <AdminHeader
        title="Dashboard"
        subtitle="Overview of your Koila Sekuwa website content and recent activity."
        action={
          <button
            type="button"
            onClick={async () => {
              await refresh()
              await loadDashboardExtras()
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-semibold text-black hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, to, highlight }) => (
          <Link key={label} to={to} className="block">
            <AdminCard className="transition hover:border-[#C80000]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-600">{label}</p>
                  <p className="mt-2 text-3xl font-extrabold text-black">{value}</p>
                </div>
                <span
                  className={`grid h-11 w-11 place-items-center rounded-xl ${
                    highlight ? 'bg-[#C80000] text-white' : 'bg-[#FFD21F] text-black'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </AdminCard>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Recent Activities</h2>
          <div className="mt-4 divide-y divide-gray-100">
            {loadingExtras ? (
              <p className="py-4 text-sm text-gray-600">Loading recent activity...</p>
            ) : logs.length === 0 ? (
              <p className="py-4 text-sm text-gray-600">No recent activity logged yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-black">{log.action}</p>
                    <p className="text-xs text-gray-600">
                      {log.module}
                      {log.details ? ` · ${log.details}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-gray-500">
                    {new Date(log.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Quick Actions</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {[
              { label: 'Edit Hero & Homepage', to: '/admin/homepage' },
              { label: 'Add Menu Item', to: '/admin/menu' },
              { label: 'Manage Offers', to: '/admin/offers' },
              { label: 'Write Blog Article', to: '/admin/articles' },
              { label: 'Upload Gallery Photos', to: '/admin/gallery' },
              { label: 'Website Settings', to: '/admin/settings' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-black transition hover:border-[#C80000] hover:bg-[#FFD21F]/20"
              >
                <span>{item.label}</span>
                <span className="text-[#C80000]">→</span>
              </Link>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  )
}

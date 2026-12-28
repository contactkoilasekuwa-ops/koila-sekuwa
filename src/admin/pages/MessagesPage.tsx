import { useEffect, useState } from 'react'
import { CheckCheck, MailOpen, Save, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbContactMessage } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ToastBanner } from '../AdminUI'

export default function MessagesPage() {
  const { siteSettings, refresh, logActivity } = useSiteStore()
  const [messages, setMessages] = useState<DbContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'resolved'>('all')
  const [deleteTarget, setDeleteTarget] = useState<DbContactMessage | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const [contactInfo, setContactInfo] = useState({
    phone: siteSettings.phone,
    email: siteSettings.email,
    whatsapp: siteSettings.whatsapp,
    formWhatsapp: siteSettings.formWhatsapp,
    address: siteSettings.address,
    hours: siteSettings.hours,
    mapLink: siteSettings.mapLink,
    mapEmbed: siteSettings.mapEmbed,
  })
  const [savingInfo, setSavingInfo] = useState(false)

  useEffect(() => {
    setContactInfo({
      phone: siteSettings.phone,
      email: siteSettings.email,
      whatsapp: siteSettings.whatsapp,
    formWhatsapp: siteSettings.formWhatsapp,
      address: siteSettings.address,
      hours: siteSettings.hours,
      mapLink: siteSettings.mapLink,
      mapEmbed: siteSettings.mapEmbed,
    })
  }, [siteSettings])

  const loadMessages = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setMessages(data as DbContactMessage[])
    setLoading(false)
  }

  useEffect(() => {
    loadMessages()
  }, [])

  const updateStatus = async (id: string, status: 'unread' | 'read' | 'resolved') => {
    const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id)
    if (!error) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)))
      setToast({ msg: `Marked as ${status}.`, type: 'success' })
    }
  }

  const saveContactInfo = async () => {
    setSavingInfo(true)
    try {
      const updated = { ...siteSettings, ...contactInfo }
      const { error } = await supabase.from('site_settings').upsert({ key: 'site_settings', value: updated })
      if (error) throw error
      await logActivity('Updated contact details', 'Contact', contactInfo.phone)
      await refresh()
      setToast({ msg: 'Contact information updated!', type: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Save failed', type: 'error' })
    } finally {
      setSavingInfo(false)
    }
  }

  const filtered = messages.filter((m) => filter === 'all' || m.status === filter)

  return (
    <div>
      <AdminHeader
        title="Contact & Messages"
        subtitle="Manage contact details and respond to messages, table reservations, and enquiries."
      />

      <div className="space-y-6">
        {/* Contact Details Editor */}
        <AdminCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-black">Restaurant Contact Information</h2>
            <button
              type="button"
              onClick={saveContactInfo}
              disabled={savingInfo}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
            >
              <Save className="h-4 w-4" /> {savingInfo ? 'Saving...' : 'Save Contact Info'}
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Phone Number</label>
              <input
                value={contactInfo.phone}
                onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Email Address</label>
              <input
                value={contactInfo.email}
                onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">WhatsApp Number (digits)</label>
              <input
                value={contactInfo.whatsapp}
                onChange={(e) => setContactInfo({ ...contactInfo, whatsapp: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Contact form → WhatsApp number (digits)</label>
              <input
                value={contactInfo.formWhatsapp}
                onChange={(e) => setContactInfo({ ...contactInfo, formWhatsapp: e.target.value })}
                placeholder="9779860119198"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Address</label>
              <input
                value={contactInfo.address}
                onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Opening Hours</label>
              <input
                value={contactInfo.hours}
                onChange={(e) => setContactInfo({ ...contactInfo, hours: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Google Maps Link</label>
              <input
                value={contactInfo.mapLink}
                onChange={(e) => setContactInfo({ ...contactInfo, mapLink: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
          </div>
        </AdminCard>

        {/* Inbox */}
        <AdminCard>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-black">Inbox ({filtered.length})</h2>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'unread', 'read', 'resolved'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                    filter === tab ? 'bg-[#C80000] text-white' : 'bg-gray-100 text-black hover:bg-[#FFD21F]/40'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-gray-600">Loading messages...</p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-600">No messages in this view.</p>
          ) : (
            <div className="space-y-3">
              {filtered.map((m) => (
                <div key={m.id} className="rounded-xl border border-gray-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-black">{m.name || m.email || 'Anonymous'}</span>
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-black">
                          {m.type}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            m.status === 'unread'
                              ? 'bg-[#C80000] text-white'
                              : m.status === 'resolved'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-[#FFD21F] text-black'
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-600">
                        {m.email} {m.phone ? `· ${m.phone}` : ''} · {new Date(m.created_at).toLocaleString()}
                      </p>
                      {m.message && <p className="mt-2 text-sm text-black">{m.message}</p>}
                    </div>
                    <div className="flex gap-1.5">
                      {m.status !== 'read' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(m.id, 'read')}
                          title="Mark as Read"
                          className="rounded border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
                        >
                          <MailOpen className="h-4 w-4" />
                        </button>
                      )}
                      {m.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(m.id, 'resolved')}
                          title="Mark as Resolved"
                          className="rounded border border-gray-200 p-1.5 text-green-700 hover:bg-green-50"
                        >
                          <CheckCheck className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        title="Delete"
                        className="rounded border border-gray-200 p-1.5 text-[#C80000] hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Message"
        message="Delete this message permanently?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return
          await supabase.from('contact_messages').delete().eq('id', deleteTarget.id)
          setMessages((prev) => prev.filter((x) => x.id !== deleteTarget.id))
          setDeleteTarget(null)
          setToast({ msg: 'Message deleted.', type: 'success' })
        }}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

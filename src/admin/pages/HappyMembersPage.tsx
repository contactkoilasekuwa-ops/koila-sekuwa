import { useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbHappyMember } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_HM = {
  customer_name: '',
  caption: '',
  photo: '',
  location_id: '',
  has_permission: true,
  is_featured: false,
  is_visible: true,
  display_order: 1,
}

export default function HappyMembersPage() {
  const { happyMembers, locations, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbHappyMember | null>(null)
  const [form, setForm] = useState(EMPTY_HM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbHappyMember | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const handleBulkUpload = async (urls: string[]) => {
    if (!urls.length) return
    const rows = urls.map((photo, idx) => ({
      customer_name: '',
      caption: '',
      photo,
      location_id: locations[0]?.id ?? '',
      has_permission: true,
      is_featured: false,
      is_visible: true,
      display_order: happyMembers.length + idx + 1,
    }))
    const { error } = await supabase.from('happy_members').insert(rows)
    if (error) {
      setToast({ msg: error.message, type: 'error' })
      return
    }
    await logActivity('Bulk uploaded Happy Members', 'Happy Members', `${urls.length} photos`)
    await refresh()
    setToast({ msg: `Uploaded ${urls.length} customer photo(s)!`, type: 'success' })
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_HM, location_id: locations[0]?.id ?? '', display_order: happyMembers.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (hm: DbHappyMember) => {
    setEditing(hm)
    setForm({
      customer_name: hm.customer_name,
      caption: hm.caption,
      photo: hm.photo,
      location_id: hm.location_id,
      has_permission: hm.has_permission,
      is_featured: hm.is_featured,
      is_visible: hm.is_visible,
      display_order: hm.display_order,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.photo.trim()) return
    setSaving(true)
    try {
      const payload = { ...form, display_order: Number(form.display_order) }
      if (editing) {
        const { error } = await supabase.from('happy_members').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('happy_members').insert(payload)
        if (error) throw error
      }
      await logActivity(editing ? 'Updated Happy Member' : 'Added Happy Member', 'Happy Members', form.customer_name)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Happy Member saved!', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Save failed'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const { error } = await supabase.from('happy_members').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted Happy Member', 'Happy Members', deleteTarget.customer_name)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Photo deleted.', type: 'success' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Happy Members"
        subtitle="Publish customer photographs (only with customer permission). Appears on /happy-members."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Photo
          </button>
        }
      />

      <AdminCard className="mb-6">
        <ImageUploader
          label="Quick Multi-Photo Upload (with Permission)"
          multiple
          folder="happy-members"
          onMultipleUpload={handleBulkUpload}
        />
      </AdminCard>

      {happyMembers.length === 0 ? (
        <AdminCard>
          <p className="py-8 text-center text-sm text-gray-600">
            No Happy Members photographs added yet. Upload photos above to publish them.
          </p>
        </AdminCard>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {happyMembers.map((hm) => (
            <AdminCard key={hm.id} className="overflow-hidden p-0">
              <img src={hm.photo} alt={hm.customer_name || 'Happy Member'} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-black">{hm.customer_name || 'Guest'}</p>
                  <div className="flex gap-1">
                    {hm.is_featured && (
                      <span className="rounded-full bg-[#C80000] px-2 py-0.5 text-[10px] font-bold text-white">
                        Featured
                      </span>
                    )}
                    <StatusBadge active={hm.is_visible && hm.has_permission} trueLabel="Published" falseLabel="Hidden" />
                  </div>
                </div>
                {hm.caption && <p className="mt-1 text-xs text-gray-700">{hm.caption}</p>}
                <div className="mt-3 flex justify-end gap-1.5 border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={async () => {
                      const { error } = await supabase.from('happy_members').update({ is_visible: !hm.is_visible }).eq('id', hm.id)
                      if (error) setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
                      else await refresh()
                    }}
                    className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-gray-100"
                    title={hm.is_visible ? 'Hide' : 'Show'}
                  >
                    {hm.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-500" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(hm)}
                    className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(hm)}
                    className="rounded-lg border border-gray-200 p-1.5 text-[#C80000] hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Happy Member' : 'Add Happy Member'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <ImageUploader
                label="Customer Photograph *"
                value={form.photo}
                onChange={(url) => setForm({ ...form, photo: url })}
                folder="happy-members"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Customer / Group Name</label>
                  <input
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Location</label>
                  <select
                    value={form.location_id}
                    onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    <option value="">Any Location</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Short Caption</label>
                <input
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div className="flex flex-wrap gap-4 text-sm font-semibold text-black">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.has_permission}
                    onChange={(e) => setForm({ ...form, has_permission: e.target.checked })}
                  />
                  Customer permission confirmed
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
                  />
                  Visible
                </label>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#C80000] px-5 py-2 text-sm font-bold text-white"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Photo"
        message="Remove this Happy Member photograph?"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

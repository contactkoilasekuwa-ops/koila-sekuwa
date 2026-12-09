import { useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbLocation } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_LOC: Omit<DbLocation, 'id'> & { id: string } = {
  id: '',
  name: '',
  area: '',
  address: '',
  description: '',
  phone: '',
  hours: '',
  image: '',
  additional_images: [],
  map_link: '',
  map_embed: '',
  is_primary: false,
  is_active: true,
  display_order: 1,
}

export default function LocationsPage() {
  const { locations, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbLocation | null>(null)
  const [form, setForm] = useState(EMPTY_LOC)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbLocation | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_LOC, display_order: locations.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (loc: DbLocation) => {
    setEditing(loc)
    setForm({ ...loc, additional_images: loc.additional_images ?? [] })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const id = (editing ? editing.id : form.id || form.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!id || !form.name.trim()) return
    setSaving(true)
    try {
      const payload = { ...form, id, display_order: Number(form.display_order) }
      if (payload.is_primary) {
        await supabase.from('locations').update({ is_primary: false }).neq('id', id)
      }
      const { error } = await supabase.from('locations').upsert(payload)
      if (error) throw error
      await logActivity(editing ? 'Updated location' : 'Added location', 'Locations', payload.name)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Location saved!', type: 'success' })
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
      const { error } = await supabase.from('locations').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted location', 'Locations', deleteTarget.name)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Location deleted.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Delete failed'), type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Our Locations"
        subtitle="Manage restaurant branches, map links, opening hours, and photos."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Location
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {locations.map((loc) => (
          <AdminCard key={loc.id} className="flex flex-col justify-between gap-4">
            <div className="flex gap-4">
              {loc.image && <img src={loc.image} alt={loc.name} className="h-20 w-24 shrink-0 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-black">{loc.name}</h3>
                  {loc.is_primary && (
                    <span className="rounded-full bg-[#C80000] px-2 py-0.5 text-[11px] font-bold text-white">
                      Primary
                    </span>
                  )}
                  <StatusBadge active={loc.is_active} trueLabel="Active" falseLabel="Inactive" />
                </div>
                <p className="mt-1 text-xs text-gray-700">{loc.address}</p>
                <p className="mt-1 text-xs text-gray-600">{loc.phone} · {loc.hours}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={async () => {
                  const { error } = await supabase.from('locations').update({ is_active: !loc.is_active }).eq('id', loc.id)
                  if (error) setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
                  else await refresh()
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-black hover:bg-gray-100"
              >
                {loc.is_active ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-gray-500" />}
                {loc.is_active ? 'Active' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => openEdit(loc)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-black hover:bg-[#FFD21F]"
              >
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(loc)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-[#C80000] hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </AdminCard>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Location' : 'Add Location'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Branch Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Area / City</label>
                  <input
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-black">Full Address *</label>
                  <input
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Contact Number</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Opening Hours</label>
                  <input
                    value={form.hours}
                    onChange={(e) => setForm({ ...form, hours: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Google Maps Link</label>
                  <input
                    value={form.map_link}
                    onChange={(e) => setForm({ ...form, map_link: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Google Maps Embed URL</label>
                  <input
                    value={form.map_embed}
                    onChange={(e) => setForm({ ...form, map_embed: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>

              <ImageUploader
                label="Main Restaurant Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="locations"
              />

              <ImageUploader
                label="Additional Images"
                multiple
                folder="locations"
                onMultipleUpload={(urls) =>
                  setForm({ ...form, additional_images: [...form.additional_images, ...urls] })
                }
              />
              {form.additional_images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.additional_images.map((url, idx) => (
                    <div key={idx} className="relative">
                      <img src={url} alt="" className="h-14 w-20 rounded border object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            additional_images: form.additional_images.filter((_, i) => i !== idx),
                          })
                        }
                        className="absolute -right-1 -top-1 rounded-full bg-[#C80000] p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-6 text-sm font-semibold text-black">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_primary}
                    onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
                  />
                  Primary Location (Featured on Homepage & Map)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                  Active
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
                  className="rounded-lg bg-[#C80000] px-5 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
                >
                  {saving ? 'Saving...' : 'Save Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Location"
        message={`Delete "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

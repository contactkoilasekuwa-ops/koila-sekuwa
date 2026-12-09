import { useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbOffer } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_OFFER = {
  title: '',
  subtitle: '',
  code: '',
  tone: 'red' as 'red' | 'gold',
  discount_text: '',
  banner_image: '',
  start_date: '',
  end_date: '',
  is_active: true,
  display_order: 1,
}

export default function OffersPage() {
  const { offers, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbOffer | null>(null)
  const [form, setForm] = useState(EMPTY_OFFER)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbOffer | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_OFFER, display_order: offers.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (o: DbOffer) => {
    setEditing(o)
    setForm({
      title: o.title,
      subtitle: o.subtitle,
      code: o.code,
      tone: o.tone,
      discount_text: o.discount_text,
      banner_image: o.banner_image,
      start_date: o.start_date ?? '',
      end_date: o.end_date ?? '',
      is_active: o.is_active,
      display_order: o.display_order,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    setSaving(true)
    try {
      const payload = {
        ...form,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        display_order: Number(form.display_order),
      }
      if (editing) {
        const { error } = await supabase.from('offers').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('offers').insert(payload)
        if (error) throw error
      }
      await logActivity(editing ? 'Updated offer' : 'Created offer', 'Offers', form.title)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Offer saved!', type: 'success' })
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
      const { error } = await supabase.from('offers').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted offer', 'Offers', deleteTarget.title)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Offer deleted.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Delete failed'), type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const toggleActive = async (o: DbOffer) => {
    const { error } = await supabase.from('offers').update({ is_active: !o.is_active }).eq('id', o.id)
    if (error) {
      setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
      return
    }
    await refresh()
  }

  return (
    <div>
      <AdminHeader
        title="Offers Management"
        subtitle="Manage homepage promotional coupon cards, discount codes, and active dates."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Offer
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((o) => (
          <AdminCard key={o.id} className="flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className={`rounded px-2.5 py-0.5 text-xs font-bold ${
                    o.tone === 'red' ? 'bg-[#C80000] text-white' : 'bg-[#FFD21F] text-black'
                  }`}
                >
                  {o.code || 'NO CODE'}
                </span>
                <StatusBadge active={o.is_active} trueLabel="Active" falseLabel="Inactive" />
              </div>
              <h3 className="mt-3 text-lg font-bold text-black">{o.title}</h3>
              <p className="mt-1 text-sm text-gray-700">{o.subtitle}</p>
              {(o.start_date || o.end_date) && (
                <p className="mt-2 text-xs text-gray-500">
                  {o.start_date || '—'} to {o.end_date || '—'}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-1.5 border-t border-gray-100 pt-3">
              <button
                type="button"
                onClick={() => toggleActive(o)}
                className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-gray-100"
                title={o.is_active ? 'Deactivate / Hide' : 'Activate / Show'}
              >
                {o.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-500" />}
              </button>
              <button
                type="button"
                onClick={() => openEdit(o)}
                className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(o)}
                className="rounded-lg border border-gray-200 p-1.5 text-[#C80000] hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </AdminCard>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Offer' : 'Add Offer'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Offer Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Rs 200 OFF"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Description / Subtitle</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="e.g. on orders above Rs 1,500"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Promo Code</label>
                  <input
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="KOILA200"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Card Color Tone</label>
                  <select
                    value={form.tone}
                    onChange={(e) => setForm({ ...form, tone: e.target.value as 'red' | 'gold' })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    <option value="red">Koila Red</option>
                    <option value="gold">Koila Yellow</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Start Date</label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">End Date</label>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
              </div>
              <ImageUploader
                label="Offer Banner (Optional)"
                value={form.banner_image}
                onChange={(url) => setForm({ ...form, banner_image: url })}
                folder="offers"
              />
              <label className="flex items-center gap-2 text-sm font-semibold text-black">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Active on Website
              </label>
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
                  {saving ? 'Saving...' : 'Save Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Offer"
        message={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

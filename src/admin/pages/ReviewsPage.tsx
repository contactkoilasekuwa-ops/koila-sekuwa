import { useEffect, useState, type FormEvent } from 'react'
import { Check, Edit2, Eye, EyeOff, Plus, Star, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbReview } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_REV = {
  customer_name: '',
  role: '',
  photo: '',
  rating: 5,
  review_text: '',
  status: 'approved' as 'pending' | 'approved' | 'rejected',
  show_on_homepage: true,
  is_visible: true,
  display_order: 1,
}

export default function ReviewsPage() {
  const { reviews, refresh, logActivity, siteSettings } = useSiteStore()
  const [gForm, setGForm] = useState({ googleRating: siteSettings.googleRating, googleReviewCount: siteSettings.googleReviewCount, googleReviewsUrl: siteSettings.googleReviewsUrl })
  const [savingG, setSavingG] = useState(false)
  useEffect(() => {
    setGForm({ googleRating: siteSettings.googleRating, googleReviewCount: siteSettings.googleReviewCount, googleReviewsUrl: siteSettings.googleReviewsUrl })
  }, [siteSettings])

  const saveGoogle = async () => {
    setSavingG(true)
    try {
      const value = {
        ...siteSettings,
        googleRating: Math.min(5, Math.max(0, Number(gForm.googleRating) || 0)),
        googleReviewCount: Math.max(0, Math.round(Number(gForm.googleReviewCount) || 0)),
        googleReviewsUrl: gForm.googleReviewsUrl.trim(),
      }
      const { error } = await supabase.from('site_settings').upsert({ key: 'site_settings', value })
      if (error) throw error
      await logActivity('Updated Google rating', 'Reviews', `${value.googleRating} (${value.googleReviewCount})`)
      await refresh()
      setToast({ msg: 'Google rating saved!', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Save failed'), type: 'error' })
    } finally {
      setSavingG(false)
    }
  }
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbReview | null>(null)
  const [form, setForm] = useState(EMPTY_REV)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbReview | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_REV, display_order: reviews.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (rev: DbReview) => {
    setEditing(rev)
    setForm({
      customer_name: rev.customer_name,
      role: rev.role,
      photo: rev.photo,
      rating: rev.rating,
      review_text: rev.review_text,
      status: rev.status,
      show_on_homepage: rev.show_on_homepage,
      is_visible: rev.is_visible,
      display_order: rev.display_order,
    })
    setModalOpen(true)
  }

  const quickStatus = async (rev: DbReview, status: 'approved' | 'rejected') => {
    const { error } = await supabase.from('reviews').update({ status, is_visible: status === 'approved' }).eq('id', rev.id)
    if (!error) {
      await logActivity(`${status} review`, 'Reviews', rev.customer_name)
      await refresh()
      setToast({ msg: `Review ${status}.`, type: 'success' })
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.customer_name.trim() || !form.review_text.trim()) return
    setSaving(true)
    try {
      const payload = { ...form, rating: Number(form.rating), display_order: Number(form.display_order) }
      if (editing) {
        const { error } = await supabase.from('reviews').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('reviews').insert(payload)
        if (error) throw error
      }
      await logActivity(editing ? 'Updated review' : 'Added review', 'Reviews', payload.customer_name)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Review saved!', type: 'success' })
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
      const { error } = await supabase.from('reviews').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted review', 'Reviews', deleteTarget.customer_name)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Review deleted.', type: 'success' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Customer Reviews"
        subtitle="Approve, edit, or hide genuine customer reviews and select which appear on the homepage."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Review
          </button>
        }
      />

      <AdminCard className="mb-6">
        <h2 className="text-base font-bold text-black">Google rating (shown in the Google Reviews section)</h2>
        <p className="mt-1 text-xs text-gray-600">
          Copy these from your Google Maps listing. Every approved & visible review below appears as a Google review card on the Home and About pages — add your real Google reviews here.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[120px_160px_1fr_auto] sm:items-end">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-black">Star rating (0–5)</span>
            <input type="number" min={0} max={5} step={0.1} value={gForm.googleRating} onChange={(e) => setGForm({ ...gForm, googleRating: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-black">Total Google reviews</span>
            <input type="number" min={0} value={gForm.googleReviewCount} onChange={(e) => setGForm({ ...gForm, googleReviewCount: Number(e.target.value) })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-black">Google listing link</span>
            <input value={gForm.googleReviewsUrl} onChange={(e) => setGForm({ ...gForm, googleReviewsUrl: e.target.value })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
          </label>
          <button type="button" onClick={saveGoogle} disabled={savingG} className="rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000] disabled:opacity-60">
            {savingG ? 'Saving...' : 'Save'}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-gray-500">Set rating to 0 to hide the number. Tip: in "Role" put something like "Local Guide · 2 weeks ago".</p>
      </AdminCard>

      <div className="space-y-3">
        {reviews.map((rev) => (
          <AdminCard key={rev.id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              {rev.photo ? (
                <img src={rev.photo} alt={rev.customer_name} className="h-11 w-11 rounded-full object-cover" />
              ) : (
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#FFD21F] font-bold text-black">
                  {rev.customer_name[0]}
                </span>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-black">{rev.customer_name}</span>
                  <span className="text-xs text-gray-600">{rev.role}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-[#FFD21F] text-[#FFD21F]" /> {rev.rating}
                  </span>
                  <StatusBadge active={rev.is_visible && rev.status === 'approved'} trueLabel="Published" falseLabel={rev.status} />
                  {rev.show_on_homepage && (
                    <span className="rounded-full border border-[#C80000]/30 px-2 py-0.5 text-[11px] font-semibold text-[#C80000]">
                      Homepage
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-800">“{rev.review_text}”</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {rev.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => quickStatus(rev, 'approved')}
                  className="rounded-lg border border-gray-200 p-1.5 text-green-700 hover:bg-green-50"
                  title="Approve"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  const { error } = await supabase.from('reviews').update({ is_visible: !rev.is_visible }).eq('id', rev.id)
                  if (error) setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
                  else await refresh()
                }}
                className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-gray-100"
                title={rev.is_visible ? 'Hide' : 'Show'}
              >
                {rev.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-500" />}
              </button>
              <button
                type="button"
                onClick={() => openEdit(rev)}
                className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(rev)}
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Review' : 'Add Customer Review'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Customer Name *</label>
                  <input
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Role / Source</label>
                  <input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Google Review, Regular Guest"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Rating (1–5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as 'pending' | 'approved' | 'rejected' })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <ImageUploader
                label="Customer Photograph (Optional)"
                value={form.photo}
                onChange={(url) => setForm({ ...form, photo: url })}
                folder="reviews"
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Review Text *</label>
                <textarea
                  required
                  rows={3}
                  value={form.review_text}
                  onChange={(e) => setForm({ ...form, review_text: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>

              <div className="flex gap-5 text-sm font-semibold text-black">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.show_on_homepage}
                    onChange={(e) => setForm({ ...form, show_on_homepage: e.target.checked })}
                  />
                  Show on Homepage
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
                  className="rounded-lg bg-[#C80000] px-5 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
                >
                  {saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Review"
        message={`Delete review by "${deleteTarget?.customer_name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbGalleryItem } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const GALLERY_CATS = ['Food', 'Ambience', 'Kitchen', 'Events']

export default function GalleryPage() {
  const { gallery, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbGalleryItem | null>(null)
  const [form, setForm] = useState({ title: '', category: 'Food', image: '', is_visible: true, display_order: 1 })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbGalleryItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const handleBulkUpload = async (urls: string[]) => {
    if (!urls.length) return
    const rows = urls.map((image, idx) => ({
      title: 'Koila Sekuwa Moment',
      category: 'Food',
      image,
      is_visible: true,
      display_order: gallery.length + idx + 1,
    }))
    const { error } = await supabase.from('gallery_items').insert(rows)
    if (error) {
      setToast({ msg: error.message, type: 'error' })
      return
    }
    await logActivity('Uploaded gallery images', 'Gallery', `${urls.length} photos`)
    await refresh()
    setToast({ msg: `Uploaded ${urls.length} image(s)!`, type: 'success' })
  }

  const openCreate = () => {
    setEditing(null)
    setForm({ title: '', category: 'Food', image: '', is_visible: true, display_order: gallery.length + 1 })
    setModalOpen(true)
  }

  const openEdit = (g: DbGalleryItem) => {
    setEditing(g)
    setForm({
      title: g.title,
      category: g.category,
      image: g.image,
      is_visible: g.is_visible,
      display_order: g.display_order,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.image.trim()) return
    setSaving(true)
    try {
      const payload = { ...form, display_order: Number(form.display_order) }
      if (editing) {
        const { error } = await supabase.from('gallery_items').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('gallery_items').insert(payload)
        if (error) throw error
      }
      await logActivity(editing ? 'Updated gallery item' : 'Added gallery item', 'Gallery', form.title)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Gallery image saved!', type: 'success' })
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
      const { error } = await supabase.from('gallery_items').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted gallery image', 'Gallery', deleteTarget.title)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Image deleted.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Delete failed'), type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const toggleVisible = async (g: DbGalleryItem) => {
    const { error } = await supabase.from('gallery_items').update({ is_visible: !g.is_visible }).eq('id', g.id)
    if (error) {
      setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
      return
    }
    await refresh()
  }

  return (
    <div>
      <AdminHeader
        title="Gallery Management"
        subtitle="Upload single or multiple images, edit captions, reorder, and toggle visibility."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Image
          </button>
        }
      />

      <AdminCard className="mb-6">
        <ImageUploader
          label="Quick Multi-Image Upload"
          multiple
          folder="gallery"
          onMultipleUpload={handleBulkUpload}
        />
      </AdminCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {gallery.map((g) => (
          <AdminCard key={g.id} className="overflow-hidden p-0">
            <img src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover" />
            <div className="p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#C80000]">{g.category}</span>
                <StatusBadge active={g.is_visible} trueLabel="Visible" falseLabel="Hidden" />
              </div>
              <p className="mt-1 truncate text-sm font-semibold text-black">{g.title || 'Untitled'}</p>
              <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs text-gray-600">
                <span>Order: {g.display_order}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleVisible(g)}
                    className="rounded border border-gray-200 p-1 text-black hover:bg-gray-100"
                    title={g.is_visible ? 'Hide' : 'Show'}
                  >
                    {g.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-gray-500" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(g)}
                    className="rounded border border-gray-200 p-1 text-black hover:bg-[#FFD21F]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(g)}
                    className="rounded border border-gray-200 p-1 text-[#C80000] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Gallery Image' : 'Add Gallery Image'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <ImageUploader
                label="Image *"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="gallery"
              />
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Caption / Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    {GALLERY_CATS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Display Order</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-black">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
                />
                Show on website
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
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Gallery Image"
        message="Remove this image from the gallery?"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

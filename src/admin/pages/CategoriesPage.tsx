import { useState, type FormEvent } from 'react'
import { Edit2, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbCategory } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

export default function CategoriesPage() {
  const { categories, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbCategory | null>(null)
  const [form, setForm] = useState({ id: '', name: '', image: '', display_order: 1, is_visible: true })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbCategory | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm({ id: '', name: '', image: '', display_order: categories.length + 1, is_visible: true })
    setModalOpen(true)
  }

  const openEdit = (cat: DbCategory) => {
    setEditing(cat)
    setForm({ ...cat })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const slug = (editing ? editing.id : form.id || form.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!slug || !form.name.trim()) return
    setSaving(true)
    try {
      const payload = {
        id: slug,
        name: form.name.trim(),
        image: form.image.trim(),
        display_order: Number(form.display_order),
        is_visible: form.is_visible,
      }
      const { error } = await supabase.from('categories').upsert(payload)
      if (error) throw error
      await logActivity(editing ? 'Updated category' : 'Added category', 'Categories', payload.name)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Category saved!', type: 'success' })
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
      const { error } = await supabase.from('categories').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted category', 'Categories', deleteTarget.name)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Category deleted.', type: 'success' })
    } catch (err) {
      setToast({ msg: getErrorMessage(err, 'Delete failed'), type: 'error' })
    } finally {
      setDeleting(false)
    }
  }

  const toggleVisible = async (cat: DbCategory) => {
    const { error } = await supabase.from('categories').update({ is_visible: !cat.is_visible }).eq('id', cat.id)
    if (error) {
      setToast({ msg: getErrorMessage(error, 'Update failed'), type: 'error' })
      return
    }
    await refresh()
    setToast({ msg: `${cat.name} ${!cat.is_visible ? 'shown' : 'hidden'}.`, type: 'success' })
  }

  return (
    <div>
      <AdminHeader
        title="Categories"
        subtitle="Manage menu categories, images, visibility, and display order."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        }
      />

      <AdminCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                <th className="py-3 pr-3">Category</th>
                <th className="py-3 pr-3">ID / Slug</th>
                <th className="py-3 pr-3">Order</th>
                <th className="py-3 pr-3">Visibility</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      {c.image && <img src={c.image} alt={c.name} className="h-10 w-10 rounded-lg object-cover" />}
                      <span className="font-semibold text-black">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs text-gray-700">{c.id}</td>
                  <td className="py-3 pr-3 text-black">{c.display_order}</td>
                  <td className="py-3 pr-3">
                    <StatusBadge active={c.is_visible} trueLabel="Visible" falseLabel="Hidden" />
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleVisible(c)}
                        className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-gray-100"
                        title={c.is_visible ? 'Hide' : 'Show'}
                      >
                        {c.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-gray-500" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="rounded-lg border border-gray-200 p-1.5 text-[#C80000] hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Category Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              {!editing && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Slug ID (optional)</label>
                  <input
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    placeholder="auto-generated from name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
              )}
              <ImageUploader
                label="Category Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="categories"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Display Order</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 text-sm font-semibold text-black">
                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
                  />
                  Show on website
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
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

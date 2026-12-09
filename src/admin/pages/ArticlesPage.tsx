import { useState, type FormEvent } from 'react'
import { Edit2, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore, type DbArticle } from '../../lib/siteStore'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, RichTextEditor, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

const EMPTY_ART = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  cover_image: '',
  author: 'Koila Sekuwa Team',
  tag: 'Behind the Grill',
  read_time: '4 min read',
  published_at: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
  status: 'published' as 'draft' | 'published',
  is_featured: false,
  seo_title: '',
  seo_description: '',
}

export default function ArticlesPage() {
  const { articles, refresh, logActivity } = useSiteStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<DbArticle | null>(null)
  const [form, setForm] = useState(EMPTY_ART)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<DbArticle | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_ART)
    setModalOpen(true)
  }

  const openEdit = (art: DbArticle) => {
    setEditing(art)
    setForm({
      slug: art.slug,
      title: art.title,
      excerpt: art.excerpt,
      content: art.content,
      cover_image: art.cover_image,
      author: art.author,
      tag: art.tag,
      read_time: art.read_time,
      published_at: art.published_at,
      status: art.status,
      is_featured: art.is_featured,
      seo_title: art.seo_title,
      seo_description: art.seo_description,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const slug = (form.slug || form.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    setSaving(true)
    try {
      const payload = { ...form, slug }
      if (editing) {
        const { error } = await supabase.from('articles').update(payload).eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('articles').insert(payload)
        if (error) throw error
      }
      await logActivity(editing ? 'Updated article' : 'Created article', 'Articles', form.title)
      await refresh()
      setModalOpen(false)
      setToast({ msg: 'Article saved!', type: 'success' })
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
      const { error } = await supabase.from('articles').delete().eq('id', deleteTarget.id)
      if (error) throw error
      await logActivity('Deleted article', 'Articles', deleteTarget.title)
      await refresh()
      setDeleteTarget(null)
      setToast({ msg: 'Article deleted.', type: 'success' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Articles & Blogs"
        subtitle="Create, edit, and publish blog articles with rich text and SEO metadata."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Plus className="h-4 w-4" /> New Article
          </button>
        }
      />

      <div className="space-y-3">
        {articles.map((a) => (
          <AdminCard key={a.id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {a.cover_image && (
                <img src={a.cover_image} alt={a.title} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-black">{a.title}</h3>
                  {a.is_featured && (
                    <span className="rounded-full bg-[#C80000] px-2 py-0.5 text-[10px] font-bold text-white">
                      Featured
                    </span>
                  )}
                  <StatusBadge active={a.status === 'published'} trueLabel="Published" falseLabel="Draft" />
                </div>
                <p className="mt-1 text-xs text-gray-600">
                  {a.author} · {a.published_at} · {a.tag}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => openEdit(a)}
                className="rounded-lg border border-gray-200 p-1.5 text-black hover:bg-[#FFD21F]"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(a)}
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
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-black">{editing ? 'Edit Article' : 'New Article'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-black" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-black">Article Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Author Name</label>
                  <input
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Publication Date</label>
                  <input
                    value={form.published_at}
                    onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Tag / Category</label>
                  <input
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <ImageUploader
                label="Cover Image"
                value={form.cover_image}
                onChange={(url) => setForm({ ...form, cover_image: url })}
                folder="articles"
              />

              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Short Description</label>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Full Article Content</label>
                <RichTextEditor value={form.content} onChange={(val) => setForm({ ...form, content: val })} />
              </div>

              <div className="grid gap-4 rounded-lg border border-gray-200 bg-gray-50 p-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">SEO Title</label>
                  <input
                    value={form.seo_title}
                    onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-black">SEO Description</label>
                  <input
                    value={form.seo_description}
                    onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm font-semibold text-black">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                />
                Feature on Homepage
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
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Article"
        message={`Delete "${deleteTarget?.title}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

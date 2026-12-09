import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import type { AboutConfig } from '../../lib/defaultData'
import { AdminCard, AdminHeader, ImageUploader, ToastBanner } from '../AdminUI'

export default function AboutUsPage() {
  const { aboutConfig, refresh, logActivity } = useSiteStore()
  const [form, setForm] = useState<AboutConfig>(aboutConfig)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setForm(aboutConfig)
  }, [aboutConfig])

  const saveAll = async () => {
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'about_config', value: form })
      if (error) throw error
      await logActivity('Updated About Us section', 'About Us', form.eyebrow)
      await refresh()
      setToast({ msg: 'About Us content saved!', type: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Save failed', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="About Us"
        subtitle="Edit the About Us homepage section and the Milestones timeline on the About page."
        action={
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        }
      />

      <div className="space-y-6">
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Story Section</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Eyebrow Label</label>
              <input
                value={form.eyebrow}
                onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Button Text</label>
                <input
                  value={form.buttonText}
                  onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Button Link</label>
                <input
                  value={form.buttonLink}
                  onChange={(e) => setForm({ ...form, buttonLink: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Desktop Heading (Line 1)</label>
              <input
                value={form.headingDesktopLine1}
                onChange={(e) => setForm({ ...form, headingDesktopLine1: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Desktop Line 2</label>
                <input
                  value={form.headingDesktopLine2}
                  onChange={(e) => setForm({ ...form, headingDesktopLine2: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Desktop Accent (Red)</label>
                <input
                  value={form.headingDesktopAccent}
                  onChange={(e) => setForm({ ...form, headingDesktopAccent: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Mobile Heading (Line 1)</label>
              <input
                value={form.headingMobileLine1}
                onChange={(e) => setForm({ ...form, headingMobileLine1: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Mobile Line 2</label>
                <input
                  value={form.headingMobileLine2}
                  onChange={(e) => setForm({ ...form, headingMobileLine2: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-black">Mobile Accent (Red)</label>
                <input
                  value={form.headingMobileAccent}
                  onChange={(e) => setForm({ ...form, headingMobileAccent: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Desktop Description</label>
              <textarea
                rows={4}
                value={form.descriptionDesktop}
                onChange={(e) => setForm({ ...form, descriptionDesktop: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Mobile Description</label>
              <textarea
                rows={4}
                value={form.descriptionMobile}
                onChange={(e) => setForm({ ...form, descriptionMobile: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>

            <ImageUploader
              label="Desktop Image"
              value={form.desktopImage}
              onChange={(url) => setForm({ ...form, desktopImage: url })}
              folder="about"
            />
            <ImageUploader
              label="Mobile Image"
              value={form.mobileImage}
              onChange={(url) => setForm({ ...form, mobileImage: url })}
              folder="about"
            />
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-black">About Page Milestones</h2>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  milestones: [...form.milestones, { year: '2026', title: 'New Milestone', description: '' }],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD21F] px-3 py-1.5 text-xs font-bold text-black"
            >
              <Plus className="h-4 w-4" /> Add Milestone
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {form.milestones.map((m, idx) => (
              <div key={idx} className="grid gap-3 rounded-lg border border-gray-200 p-3 sm:grid-cols-[100px_1fr_2fr_auto]">
                <input
                  value={m.year}
                  onChange={(e) => {
                    const next = [...form.milestones]
                    next[idx] = { ...m, year: e.target.value }
                    setForm({ ...form, milestones: next })
                  }}
                  placeholder="Year"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <input
                  value={m.title}
                  onChange={(e) => {
                    const next = [...form.milestones]
                    next[idx] = { ...m, title: e.target.value }
                    setForm({ ...form, milestones: next })
                  }}
                  placeholder="Title"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <input
                  value={m.description}
                  onChange={(e) => {
                    const next = [...form.milestones]
                    next[idx] = { ...m, description: e.target.value }
                    setForm({ ...form, milestones: next })
                  }}
                  placeholder="Description"
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, milestones: form.milestones.filter((_, i) => i !== idx) })
                  }
                  className="grid place-items-center rounded-lg border border-gray-200 px-3 text-[#C80000] hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

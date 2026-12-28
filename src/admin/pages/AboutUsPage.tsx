import { useEffect, useState } from 'react'
import { Eye, EyeOff, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import type { AboutConfig } from '../../lib/defaultData'
import { AdminCard, AdminHeader, ImageUploader, StatusBadge, ToastBanner, getErrorMessage } from '../AdminUI'

export default function AboutUsPage() {
  const { aboutConfig, refresh, logActivity } = useSiteStore()
  const [form, setForm] = useState<AboutConfig>(aboutConfig)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setForm(aboutConfig)
  }, [aboutConfig])

  const isPageVisible = form.isPageVisible !== false

  const saveAll = async (nextForm = form, customMsg?: string) => {
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'about_config', value: nextForm })
      if (error) throw error
      await logActivity('Updated About Us section', 'About Us', nextForm.eyebrow)
      await refresh()
      setToast({ msg: customMsg ?? 'About Us content saved!', type: 'success' })
    } catch (e) {
      setToast({ msg: getErrorMessage(e, 'Save failed'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const togglePageVisibility = async () => {
    const nextVisible = !isPageVisible
    const nextForm = { ...form, isPageVisible: nextVisible }
    setForm(nextForm)
    await saveAll(nextForm, nextVisible ? 'About page is now visible on the website.' : 'About page is now hidden from the website.')
  }

  return (
    <div>
      <AdminHeader
        title="About Us"
        subtitle="Edit the About Us homepage section, Founder section, and About page visibility."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge active={isPageVisible} trueLabel="Page Visible" falseLabel="Page Hidden" />
            <button
              type="button"
              onClick={togglePageVisibility}
              disabled={saving}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                isPageVisible
                  ? 'border-gray-300 bg-white text-black hover:bg-gray-100'
                  : 'border-[#FFD21F] bg-[#FFD21F] text-black hover:bg-[#f2c40f]'
              } disabled:opacity-60`}
            >
              {isPageVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {isPageVisible ? 'Hide About Page' : 'Show About Page'}
            </button>
            <button
              type="button"
              onClick={() => saveAll()}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000] disabled:opacity-60"
            >
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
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
          <h2 className="text-lg font-bold text-black">About Page — Founder</h2>
          <p className="mt-1 text-xs text-gray-600">Shown on the About page below the story. Separate paragraphs with an empty line.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Small heading</label>
              <input value={form.founder.eyebrow} onChange={(e) => setForm({ ...form, founder: { ...form.founder, eyebrow: e.target.value } })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Main heading</label>
              <input value={form.founder.heading} onChange={(e) => setForm({ ...form, founder: { ...form.founder, heading: e.target.value } })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Founder name</label>
              <input value={form.founder.name} onChange={(e) => setForm({ ...form, founder: { ...form.founder, name: e.target.value } })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Title / role</label>
              <input value={form.founder.role} onChange={(e) => setForm({ ...form, founder: { ...form.founder, role: e.target.value } })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-black">Founder story</label>
              <textarea rows={7} value={form.founder.story} onChange={(e) => setForm({ ...form, founder: { ...form.founder, story: e.target.value } })} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black" />
            </div>
            <ImageUploader label="Founder photo" value={form.founder.image} onChange={(url) => setForm({ ...form, founder: { ...form.founder, image: url } })} folder="about" />
          </div>
        </AdminCard>
      </div>

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

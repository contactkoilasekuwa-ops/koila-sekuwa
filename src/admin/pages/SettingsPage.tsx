import { useEffect, useState } from 'react'
import { KeyRound, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import { useSiteStore } from '../../lib/siteStore'
import type { SiteSettingsConfig } from '../../lib/defaultData'
import { AdminCard, AdminHeader, ImageUploader, ToastBanner } from '../AdminUI'

export default function SettingsPage() {
  const { siteSettings, refresh, logActivity } = useSiteStore()
  const { updatePassword } = useAuth()
  const [form, setForm] = useState<SiteSettingsConfig>(siteSettings)
  const [saving, setSaving] = useState(false)
  const [newPass, setNewPass] = useState('')
  const [savingPass, setSavingPass] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setForm(siteSettings)
  }, [siteSettings])

  const saveSettings = async () => {
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'site_settings', value: form })
      if (error) throw error
      await logActivity('Updated Website Settings', 'Settings', form.siteName)
      await refresh()
      setToast({ msg: 'Website settings saved!', type: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Save failed', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (newPass.length < 6) {
      setToast({ msg: 'Password must be at least 6 characters.', type: 'error' })
      return
    }
    setSavingPass(true)
    try {
      await updatePassword(newPass)
      setNewPass('')
      setToast({ msg: 'Admin password updated successfully!', type: 'success' })
    } catch (e) {
      setToast({ msg: e instanceof Error ? e.message : 'Password update failed', type: 'error' })
    } finally {
      setSavingPass(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Website Settings"
        subtitle="Manage branding, navigation links, footer content, social links, SEO, Cloudinary media, and security."
        action={
          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000]"
          >
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        }
      />

      <div className="space-y-6">
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Brand, Logo & Favicon</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Website Name</label>
              <input
                value={form.siteName}
                onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Tagline</label>
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <ImageUploader
              label="Website Logo"
              value={form.logoUrl}
              onChange={(url) => setForm({ ...form, logoUrl: url })}
              folder="branding"
            />
            <ImageUploader
              label="Favicon"
              value={form.faviconUrl}
              onChange={(url) => setForm({ ...form, faviconUrl: url })}
              folder="branding"
            />
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Header Navigation Links</h2>
          <div className="mt-4 space-y-2">
            {form.navLinks.map((link, idx) => (
              <div key={idx} className="grid items-center gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <input
                  value={link.label}
                  onChange={(e) => {
                    const next = [...form.navLinks]
                    next[idx] = { ...link, label: e.target.value }
                    setForm({ ...form, navLinks: next })
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <input
                  value={link.to}
                  onChange={(e) => {
                    const next = [...form.navLinks]
                    next[idx] = { ...link, to: e.target.value }
                    setForm({ ...form, navLinks: next })
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-black">
                  <input
                    type="checkbox"
                    checked={link.visible}
                    onChange={(e) => {
                      const next = [...form.navLinks]
                      next[idx] = { ...link, visible: e.target.checked }
                      setForm({ ...form, navLinks: next })
                    }}
                  />
                  Visible
                </label>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Footer, Social Links & Floating Call Button</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-black">Footer Brand Description</label>
              <textarea
                rows={2}
                value={form.footerDescription}
                onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Copyright Text</label>
              <input
                value={form.copyrightText}
                onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Floating Call Number</label>
              <div className="flex items-center gap-3">
                <input
                  value={form.floatingCallNumber}
                  onChange={(e) => setForm({ ...form, floatingCallNumber: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
                <label className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-black">
                  <input
                    type="checkbox"
                    checked={form.floatingCallEnabled}
                    onChange={(e) => setForm({ ...form, floatingCallEnabled: e.target.checked })}
                  />
                  Enabled
                </label>
              </div>
            </div>
            {(['facebook', 'instagram', 'tiktok', 'youtube'] as const).map((net) => (
              <div key={net}>
                <label className="mb-1 block text-xs font-semibold capitalize text-black">{net} URL</label>
                <input
                  value={form.socials[net]}
                  onChange={(e) => setForm({ ...form, socials: { ...form.socials, [net]: e.target.value } })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Default SEO & Cloudinary Media</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Default SEO Title</label>
              <input
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Default SEO Description</label>
              <input
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Cloudinary Cloud Name</label>
              <input
                value={form.cloudinaryCloudName}
                onChange={(e) => setForm({ ...form, cloudinaryCloudName: e.target.value })}
                placeholder="e.g. dxyz123abc (optional; falls back to Supabase Storage)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Cloudinary Unsigned Upload Preset</label>
              <input
                value={form.cloudinaryUploadPreset}
                onChange={(e) => setForm({ ...form, cloudinaryUploadPreset: e.target.value })}
                placeholder="e.g. koila_unsigned"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Admin Security (Change Password)</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="max-w-sm flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
            />
            <button
              type="button"
              onClick={handlePasswordChange}
              disabled={savingPass}
              className="inline-flex items-center gap-2 rounded-lg bg-[#FFD21F] px-4 py-2 text-sm font-bold text-black hover:bg-[#f2c40f]"
            >
              <KeyRound className="h-4 w-4" /> {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </AdminCard>
      </div>

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

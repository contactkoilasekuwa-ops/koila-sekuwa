import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, ExternalLink, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import type {
  BestsellersConfig,
  HeroBannerItem,
  HomepageSectionsMeta,
  HomeSectionConfig,
} from '../../lib/defaultData'
import { AdminCard, AdminHeader, ConfirmModal, ImageUploader, ToastBanner, getErrorMessage } from '../AdminUI'

export default function HomepagePage() {
  const {
    homeSections,
    heroBanners,
    bestsellersConfig,
    sectionsMeta,
    refresh,
    logActivity,
  } = useSiteStore()

  const [sections, setSections] = useState<HomeSectionConfig[]>(homeSections)
  const [banners, setBanners] = useState<HeroBannerItem[]>(heroBanners)
  const [bestCfg, setBestCfg] = useState<BestsellersConfig>(bestsellersConfig)
  const [meta, setMeta] = useState<HomepageSectionsMeta>(sectionsMeta)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [deleteBannerId, setDeleteBannerId] = useState<string | null>(null)

  useEffect(() => {
    setSections([...homeSections].sort((a, b) => a.order - b.order))
    setBanners([...heroBanners].sort((a, b) => a.displayOrder - b.displayOrder))
    setBestCfg(bestsellersConfig)
    setMeta(sectionsMeta)
  }, [homeSections, heroBanners, bestsellersConfig, sectionsMeta])

  const moveSection = (idx: number, dir: -1 | 1) => {
    const next = [...sections]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setSections(next.map((s, i) => ({ ...s, order: i + 1 })))
  }

  const toggleSection = (id: string) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)))
  }

  const addBanner = () => {
    setBanners((prev) => [
      ...prev,
      {
        id: `hero-${Date.now()}`,
        subtitle: 'Welcome to',
        brandTitle: 'KOILA',
        brandAccent: 'SEKUWA',
        mainHeading: 'सेकुवा खाने मुड छ?',
        nepaliHeading: 'कोइला छ नि!',
        buttonText: 'Explore Menu',
        buttonLink: '/menu',
        desktopImage: '/images/hero-person-1536.webp',
        mobileImage: '/images/hero-person-900.webp',
        displayOrder: prev.length + 1,
        isActive: true,
      },
    ])
  }

  const updateBanner = (id: string, patch: Partial<HeroBannerItem>) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  const saveAll = async () => {
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert([
        { key: 'home_sections', value: sections },
        { key: 'hero_banners', value: banners },
        { key: 'bestsellers_config', value: bestCfg },
        { key: 'sections_meta', value: meta },
      ])
      if (error) throw error
      await logActivity('Updated Homepage settings', 'Homepage', 'Saved section order, hero banners & headings')
      await refresh()
      setToast({ msg: 'Homepage changes saved and published!', type: 'success' })
    } catch (e) {
      setToast({ msg: getErrorMessage(e, 'Failed to save homepage'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Homepage Management"
        subtitle="Manage section order, visibility, hero banners, and homepage headings."
        action={
          <>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-50"
            >
              Preview Website <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={saveAll}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C80000] px-4 py-2 text-sm font-bold text-white hover:bg-[#A80000] disabled:opacity-60"
            >
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      />

      <div className="space-y-6">
        {/* Section Order & Visibility */}
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Section Visibility & Display Order</h2>
          <p className="mt-1 text-xs text-gray-600">Show/hide sections or reorder how they appear on the homepage.</p>
          <div className="mt-4 space-y-2">
            {sections.map((s, idx) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-6 w-6 place-items-center rounded bg-[#FFD21F] text-xs font-bold text-black">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-black">{s.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="rounded border border-gray-300 bg-white p-1.5 text-black hover:bg-gray-100 disabled:opacity-40"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    className="rounded border border-gray-300 bg-white p-1.5 text-black hover:bg-gray-100 disabled:opacity-40"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSection(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold ${
                      s.visible ? 'bg-[#FFD21F] text-black' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {s.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {s.visible ? 'Visible' : 'Hidden'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Hero Section */}
        <AdminCard>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-black">Hero Section Banners</h2>
              <p className="mt-1 text-xs text-gray-600">Edit headings, subtitle, CTA button, and desktop/mobile images.</p>
            </div>
            <button
              type="button"
              onClick={addBanner}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD21F] px-3 py-2 text-xs font-bold text-black hover:bg-[#f2c40f]"
            >
              <Plus className="h-4 w-4" /> Add Banner
            </button>
          </div>

          <div className="mt-4 space-y-5">
            {banners.map((b, idx) => (
              <div key={b.id} className="rounded-xl border border-gray-200 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-black">Banner #{idx + 1}</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold text-black">
                      <input
                        type="checkbox"
                        checked={b.isActive}
                        onChange={(e) => updateBanner(b.id, { isActive: e.target.checked })}
                      />
                      Active
                    </label>
                    {banners.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setDeleteBannerId(b.id)}
                        className="text-[#C80000] hover:underline"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Subtitle</label>
                    <input
                      value={b.subtitle}
                      onChange={(e) => updateBanner(b.id, { subtitle: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Display Order</label>
                    <input
                      type="number"
                      value={b.displayOrder}
                      onChange={(e) => updateBanner(b.id, { displayOrder: Number(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Brand Title</label>
                    <input
                      value={b.brandTitle}
                      onChange={(e) => updateBanner(b.id, { brandTitle: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Brand Accent (Yellow)</label>
                    <input
                      value={b.brandAccent}
                      onChange={(e) => updateBanner(b.id, { brandAccent: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Main Heading (Line 1)</label>
                    <input
                      value={b.mainHeading}
                      onChange={(e) => updateBanner(b.id, { mainHeading: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Nepali Highlight Heading (Line 2)</label>
                    <input
                      value={b.nepaliHeading}
                      onChange={(e) => updateBanner(b.id, { nepaliHeading: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Button Text</label>
                    <input
                      value={b.buttonText}
                      onChange={(e) => updateBanner(b.id, { buttonText: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-black">Button Link</label>
                    <input
                      value={b.buttonLink}
                      onChange={(e) => updateBanner(b.id, { buttonLink: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
                    />
                  </div>
                  <ImageUploader
                    label="Desktop Banner Image"
                    value={b.desktopImage}
                    onChange={(url) => updateBanner(b.id, { desktopImage: url })}
                    folder="hero"
                  />
                  <ImageUploader
                    label="Mobile Banner Image"
                    value={b.mobileImage}
                    onChange={(url) => updateBanner(b.id, { mobileImage: url })}
                    folder="hero"
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>

        {/* Other Homepage Sections Headings */}
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Other Homepage Section Headings</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Offers Heading</label>
              <input
                value={meta.offersHeading}
                onChange={(e) => setMeta({ ...meta, offersHeading: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Offers Hint</label>
              <input
                value={meta.offersHint}
                onChange={(e) => setMeta({ ...meta, offersHint: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Bestsellers Eyebrow</label>
              <input
                value={bestCfg.eyebrow}
                onChange={(e) => setBestCfg({ ...bestCfg, eyebrow: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Bestsellers Heading</label>
              <input
                value={bestCfg.heading}
                onChange={(e) => setBestCfg({ ...bestCfg, heading: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Bestsellers Accent</label>
              <input
                value={bestCfg.accent}
                onChange={(e) => setBestCfg({ ...bestCfg, accent: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">View Full Menu Button Text</label>
              <input
                value={bestCfg.buttonText}
                onChange={(e) => setBestCfg({ ...bestCfg, buttonText: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Blog Section Heading</label>
              <input
                value={meta.blogHeading}
                onChange={(e) => setMeta({ ...meta, blogHeading: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Reviews Section Heading</label>
              <input
                value={meta.testimonialsHeading}
                onChange={(e) => setMeta({ ...meta, testimonialsHeading: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Gallery Strip Heading</label>
              <input
                value={meta.galleryHeading}
                onChange={(e) => setMeta({ ...meta, galleryHeading: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
          </div>
        </AdminCard>
      </div>

      <ConfirmModal
        open={!!deleteBannerId}
        title="Delete Hero Banner"
        message="Are you sure you want to remove this hero banner?"
        onCancel={() => setDeleteBannerId(null)}
        onConfirm={() => {
          setBanners((prev) => prev.filter((b) => b.id !== deleteBannerId))
          setDeleteBannerId(null)
        }}
      />

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

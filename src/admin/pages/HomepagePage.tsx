import { useEffect, useState } from 'react'
import { ExternalLink, Save } from 'lucide-react'
import HeroSlideEditor from '../HeroSlideEditor'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import type {
  BestsellersConfig,
  HeroBannerItem,
  HomepageSectionsMeta,
} from '../../lib/defaultData'
import { AdminCard, AdminHeader, ToastBanner, getErrorMessage } from '../AdminUI'

export default function HomepagePage() {
  const {
    heroBanners,
    categories,
    menuItems,
    bestsellersConfig,
    sectionsMeta,
    refresh,
    logActivity,
  } = useSiteStore()

  const [banners, setBanners] = useState<HeroBannerItem[]>(heroBanners)
  const [bestCfg, setBestCfg] = useState<BestsellersConfig>(bestsellersConfig)
  const [meta, setMeta] = useState<HomepageSectionsMeta>(sectionsMeta)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setBanners([...heroBanners].sort((a, b) => a.displayOrder - b.displayOrder))
    setBestCfg(bestsellersConfig)
    setMeta(sectionsMeta)
  }, [heroBanners, bestsellersConfig, sectionsMeta])

  const moveBanner = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= banners.length) return
    const next = [...banners]
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setBanners(next.map((b, i) => ({ ...b, displayOrder: i + 1 })))
  }

  const updateBanner =(id: string, patch: Partial<HeroBannerItem>) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  const saveAll = async () => {
    setSaving(true)
    try {
      const { error } = await supabase.from('site_settings').upsert([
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
        {/* Hero Section */}
        <AdminCard>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-black">Hero Slider</h2>
              <p className="mt-1 text-xs text-gray-600">Active slides play in this order and loop automatically. Use the Active switch to show or hide a slide, and choose where each slide's Explore Menu button goes.</p>
            </div>
          </div>

          <div className="mt-4 space-y-5">
            {banners.map((b, idx) => (
              <HeroSlideEditor
                key={b.id}
                banner={b}
                index={idx}
                total={banners.length}
                categories={categories}
                menuItems={menuItems}
                onChange={(patch) => updateBanner(b.id, patch)}
                onMove={(dir) => moveBanner(idx, dir)}
              />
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

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

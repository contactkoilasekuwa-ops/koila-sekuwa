import { useState } from 'react'
import { Check, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import { NAV_THEMES, PAGE_BGS } from '../../components/navThemes'
import { AdminCard, AdminHeader, ToastBanner, getErrorMessage } from '../AdminUI'

/** Website colours — the navbar colour scheme and page background every visitor sees. Saves on click. */
export default function ThemePage() {
  const { siteSettings, refresh, logActivity } = useSiteStore()
  const [saving, setSaving] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const navTheme = siteSettings.navTheme || NAV_THEMES[0].id
  const pageBg = siteSettings.pageBg || PAGE_BGS[0].id

  const save = async (patch: { navTheme?: string; pageBg?: string }, label: string) => {
    setSaving(label)
    try {
      const { error } = await supabase.from('site_settings').upsert({ key: 'site_settings', value: { ...siteSettings, ...patch } })
      if (error) throw error
      await logActivity('Changed website theme', 'Theme', label)
      await refresh()
      setToast({ msg: `${label} applied to the website!`, type: 'success' })
    } catch (e) {
      setToast({ msg: getErrorMessage(e, 'Failed to save theme'), type: 'error' })
    } finally {
      setSaving(null)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Theme & Colours"
        subtitle="Pick the navbar colour and page background. Changes go live immediately."
        action={
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-50">
            Preview Website <ExternalLink className="h-4 w-4" />
          </a>
        }
      />

      <div className="space-y-6">
        <AdminCard>
          <h2 className="text-lg font-bold text-black">Navbar colour</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NAV_THEMES.map((th) => {
              const on = navTheme === th.id
              return (
                <button
                  key={th.id}
                  type="button"
                  disabled={!!saving}
                  onClick={() => !on && save({ navTheme: th.id }, th.label)}
                  className={`overflow-hidden rounded-xl border-2 text-left transition disabled:opacity-60 ${on ? 'border-[#C80000] shadow-md' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  {/* mini navbar preview */}
                  <div className="flex h-12 items-center gap-2 px-3" style={{ background: th.swatch[0] }}>
                    <span className="h-5 w-12 rounded bg-white/70" />
                    <span className="ml-auto h-6 w-16 rounded-full" style={{ background: th.swatch[1] }} />
                  </div>
                  <div className="flex items-center justify-between bg-white px-3 py-2.5">
                    <span className="text-sm font-semibold text-black">{saving === th.label ? 'Applying…' : th.label}</span>
                    {on && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C80000]">
                        <Check className="h-4 w-4" /> Active
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-bold text-black">Page background</h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {PAGE_BGS.map((b) => {
              const on = pageBg === b.id
              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={!!saving}
                  onClick={() => !on && save({ pageBg: b.id }, `${b.label} background`)}
                  className={`flex items-center gap-2 rounded-full border-2 py-1.5 pl-1.5 pr-4 text-sm font-semibold text-black transition disabled:opacity-60 ${on ? 'border-[#C80000]' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full ring-1 ring-black/15" style={{ background: b.color }}>
                    {on && <Check className="h-4 w-4 text-[#C80000]" />}
                  </span>
                  {b.label}
                </button>
              )
            })}
          </div>
        </AdminCard>
      </div>

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

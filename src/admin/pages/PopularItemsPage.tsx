import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useSiteStore } from '../../lib/siteStore'
import type { PopularConfig } from '../../lib/defaultData'
import { AdminCard, AdminHeader, ToastBanner, getErrorMessage } from '../AdminUI'

export default function PopularItemsPage() {
  const { menuItems, popularConfig, refresh, logActivity } = useSiteStore()
  const [cfg, setCfg] = useState<PopularConfig>(popularConfig)
  const [popularIds, setPopularIds] = useState<number[]>([])
  const [selectedToAdd, setSelectedToAdd] = useState<number | ''>('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    setCfg(popularConfig)
    const list = menuItems
      .filter((m) => m.is_popular)
      .sort((a, b) => a.popular_order - b.popular_order)
      .map((m) => m.id)
    setPopularIds(list)
  }, [menuItems, popularConfig])

  const availableToAdd = menuItems.filter((m) => !popularIds.includes(m.id))

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...popularIds]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    setPopularIds(next)
  }

  const addItem = () => {
    if (!selectedToAdd) return
    setPopularIds((prev) => [...prev, Number(selectedToAdd)])
    setSelectedToAdd('')
  }

  const saveAll = async () => {
    setSaving(true)
    try {
      const { error: sErr } = await supabase.from('site_settings').upsert({ key: 'popular_config', value: cfg })
      if (sErr) throw sErr
      const { error: rErr } = await supabase.from('menu_items').update({ is_popular: false, popular_order: 99 }).neq('id', -1)
      if (rErr) throw rErr
      for (let i = 0; i < popularIds.length; i++) {
        const { error: uErr } = await supabase
          .from('menu_items')
          .update({ is_popular: true, popular_order: i + 1 })
          .eq('id', popularIds[i])
        if (uErr) throw uErr
      }
      await logActivity('Updated Popular Items', 'Popular Items', `${popularIds.length} items`)
      await refresh()
      setToast({ msg: 'Popular Items section updated!', type: 'success' })
    } catch (e) {
      setToast({ msg: getErrorMessage(e, 'Save failed'), type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <AdminHeader
        title="Popular Items"
        subtitle="Select which menu items appear in the Popular Items carousel and set their order."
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
          <h2 className="text-lg font-bold text-black">Section Heading & Button</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Heading Prefix</label>
              <input
                value={cfg.headingPrefix}
                onChange={(e) => setCfg({ ...cfg, headingPrefix: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Heading Accent (Red)</label>
              <input
                value={cfg.headingAccent}
                onChange={(e) => setCfg({ ...cfg, headingAccent: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Button Text</label>
              <input
                value={cfg.buttonText}
                onChange={(e) => setCfg({ ...cfg, buttonText: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-black">Button Link</label>
              <input
                value={cfg.buttonLink}
                onChange={(e) => setCfg({ ...cfg, buttonLink: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black"
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-black">Selected Popular Items ({popularIds.length})</h2>
            <div className="flex gap-2">
              <select
                value={selectedToAdd}
                onChange={(e) => setSelectedToAdd(e.target.value ? Number(e.target.value) : '')}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-black"
              >
                <option value="">Select menu item to add...</option>
                {availableToAdd.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Rs {m.price})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addItem}
                disabled={!selectedToAdd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD21F] px-3.5 py-2 text-sm font-bold text-black disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {popularIds.map((id, idx) => {
              const item = menuItems.find((m) => m.id === id)
              if (!item) return null
              return (
                <div
                  key={id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-6 w-6 place-items-center rounded bg-[#FFD21F] text-xs font-bold text-black">
                      {idx + 1}
                    </span>
                    {item.image && <img src={item.image} alt={item.name} className="h-9 w-9 rounded object-cover" />}
                    <div>
                      <p className="text-sm font-semibold text-black">{item.name}</p>
                      <p className="text-xs text-gray-600">NRS {item.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className="rounded border border-gray-300 bg-white p-1.5 text-black disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(idx, 1)}
                      disabled={idx === popularIds.length - 1}
                      className="rounded border border-gray-300 bg-white p-1.5 text-black disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPopularIds((prev) => prev.filter((x) => x !== id))}
                      className="rounded border border-gray-300 bg-white p-1.5 text-[#C80000] hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </AdminCard>
      </div>

      <ToastBanner message={toast?.msg ?? null} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  )
}

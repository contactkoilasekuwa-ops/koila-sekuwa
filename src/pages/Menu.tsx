import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SearchX, Sparkles, X } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { MenuCard, Reveal } from '../components/ui'

type Diet = 'all' | 'veg' | 'nonveg' | 'best'

export default function MenuPage() {
  const { menuItems, categories, siteSettings } = useSiteStore()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? 'all'
  const diet = (params.get('type') as Diet) ?? 'all'
  const [q, setQ] = useState(params.get('q') ?? '')
  const urlQ = params.get('q')
  // ?items=1,4,7 — a hand-picked set of dishes (e.g. from a hero slide's Explore Menu button)
  const pickedParam = params.get('items') ?? ''
  // dishes that were deleted / hidden since the link was made are ignored; if none are left, show the full menu
  const picked = useMemo(() => {
    const ids = pickedParam.split(',').map(Number).filter((n) => Number.isFinite(n) && n > 0)
    return ids.filter((id) => menuItems.some((m) => m.id === id && m.is_available))
  }, [pickedParam, menuItems])
  useEffect(() => {
    if (urlQ !== null) setQ(urlQ)
  }, [urlQ])

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    p.delete('items')
    if (v === 'all') p.delete(k)
    else p.set(k, v)
    setParams(p, { replace: true })
  }

  const items = useMemo(
    () =>
      menuItems
        .filter((m) => m.is_available)
        .filter((m) => !picked.length || picked.includes(m.id))
        .filter((m) => cat === 'all' || m.category === cat)
        .filter((m) => (diet === 'veg' ? m.veg : diet === 'nonveg' ? !m.veg : diet === 'best' ? m.bestseller : true))
        .filter((m) => m.name.toLowerCase().includes(q.toLowerCase()) || m.description.toLowerCase().includes(q.toLowerCase()))
        .map((m) => ({
          id: m.id,
          name: m.name,
          category: m.category,
          price: m.discount_price ?? m.price,
          veg: m.veg,
          bestseller: m.bestseller,
          spicy: m.spice_level,
          image: m.image,
          desc: m.description,
        })),
    [menuItems, cat, diet, q, picked],
  )

  const tabs = [{ id: 'all', name: 'All' }, ...categories.filter((c) => c.is_visible)]

  return (
    <section className="bg-page pb-28 pt-[84px]">
      {/* filter bar */}
        <div className="border-b border-black/5 bg-white py-5">
          <div className="container-x flex flex-col gap-4">
            <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
              <div className="relative max-w-md flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search sekuwa, momo, soup…"
                  className="w-full rounded-full border border-black/10 bg-white py-3 pl-12 pr-4 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['all', 'All', 'border-coal text-coal', 'bg-coal'],
                    ['veg', 'Veg', 'border-green-600 text-green-600', 'bg-green-600'],
                    ['nonveg', 'Non-Veg', 'border-brand text-brand', 'bg-brand'],
                    ['best', 'Best Seller', 'border-gold text-gold', 'bg-gold'],
                  ] as const
                ).map(([id, label, cls, bg]) => (
                  <button key={id} onClick={() => set('type', id)} className={`rounded-full border-2 px-5 py-1.5 font-semibold transition ${cls} ${diet === id ? `${bg} !text-white` : 'hover:bg-black/5'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]" data-lenis-prevent-wheel>
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => set('cat', t.id)}
                  className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${cat === t.id ? 'text-white' : 'bg-cream text-coal hover:text-brand'}`}
                >
                  {cat === t.id && <motion.span layoutId="menu-cat" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="container-x mt-12">
          <Reveal className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="font-serif text-4xl text-coal md:text-5xl">{picked.length ? 'Featured Dishes' : tabs.find((t) => t.id === cat)?.name ?? 'All'}</h2>
              <p className="mt-2 text-ink/60">{items.length}{siteSettings.showPrices !== false ? ' dishes · prices inclusive of VAT' : ' dishes'}</p>
            </div>
            {picked.length > 0 && (
              <button
                onClick={() => {
                  const p = new URLSearchParams(params)
                  p.delete('items')
                  setParams(p, { replace: true })
                }}
                className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-4 py-2 text-sm font-semibold text-coal transition hover:bg-gold/40"
              >
                <Sparkles className="h-4 w-4 text-brand" /> Showing hand-picked dishes · View full menu <X className="h-4 w-4" />
              </button>
            )}
          </Reveal>

          <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {items.map((m, i) => (
                <MenuCard key={m.id} item={m} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>

          {items.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-24 text-center">
              <SearchX className="h-16 w-16 text-brand/40" />
              <p className="mt-4 text-xl font-semibold">No dishes match your filters</p>
              <button onClick={() => { setQ(''); setParams({}) }} className="mt-4 font-semibold text-brand">Clear filters</button>
            </motion.div>
          )}

          <p className="mt-20 text-center text-sm text-ink/50">
            🌶 Spice level shown with flames · ● Green = Veg · ● Red = Non-veg · Please inform our staff about any allergies.
          </p>
      </div>
    </section>
  )
}

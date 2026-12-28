import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ExternalLink, Search, Trash2 } from 'lucide-react'
import type { DbCategory, DbMenuItem } from '../lib/siteStore'
import { heroButtonHref, type HeroBannerItem, type HeroButtonTarget, type HeroFxPreset } from '../lib/defaultData'
import { ImageUploader } from './AdminUI'

const input = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black'
const labelCls = 'mb-1 block text-xs font-semibold text-black'

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-gray-500">{hint}</p>}
    </div>
  )
}

/** Picks where a slide's Explore Menu button sends visitors. */
function ButtonTargetPicker({
  banner,
  onChange,
  categories,
  menuItems,
}: {
  banner: HeroBannerItem
  onChange: (t: HeroButtonTarget) => void
  categories: DbCategory[]
  menuItems: DbMenuItem[]
}) {
  const target: HeroButtonTarget = banner.buttonTarget ?? (banner.buttonLink && banner.buttonLink !== '/menu' ? { type: 'custom', link: banner.buttonLink } : { type: 'all' })
  const [q, setQ] = useState('')
  const picked = target.type === 'dishes' ? target.dishIds ?? [] : []
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id
  const list = useMemo(
    () => menuItems.filter((m) => !q || m.name.toLowerCase().includes(q.toLowerCase()) || m.category.toLowerCase().includes(q.toLowerCase())),
    [menuItems, q],
  )

  const setType = (type: HeroButtonTarget['type']) => {
    if (type === 'all') onChange({ type: 'all' })
    if (type === 'category') onChange({ type: 'category', category: target.type === 'category' ? target.category : categories[0]?.id ?? '' })
    if (type === 'dishes') onChange({ type: 'dishes', dishIds: picked })
    if (type === 'custom') onChange({ type: 'custom', link: target.type === 'custom' ? target.link : banner.buttonLink || '/menu' })
  }
  const toggleDish = (id: number) => onChange({ type: 'dishes', dishIds: picked.includes(id) ? picked.filter((d) => d !== id) : [...picked, id] })

  const options: [HeroButtonTarget['type'], string][] = [
    ['all', 'Full menu'],
    ['category', 'A category'],
    ['dishes', 'Hand-picked dishes'],
    ['custom', 'Custom link'],
  ]

  return (
    <div className="rounded-lg border border-[#FFD21F]/70 bg-[#FFFBEA] p-3 sm:col-span-2">
      <p className="text-xs font-bold text-black">“Explore Menu” button opens…</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setType(id)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${target.type === id ? 'bg-[#C80000] text-white' : 'border border-gray-300 bg-white text-black hover:bg-gray-50'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {target.type === 'category' && (
        <select value={target.category} onChange={(e) => onChange({ type: 'category', category: e.target.value })} className={`${input} mt-3 bg-white`}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}

      {target.type === 'custom' && (
        <input value={target.link} onChange={(e) => onChange({ type: 'custom', link: e.target.value })} placeholder="/menu?cat=momo or https://…" className={`${input} mt-3 bg-white`} />
      )}

      {target.type === 'dishes' && (
        <div className="mt-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes…" className={`${input} bg-white pl-9`} />
          </div>
          <p className="mt-2 text-[11px] font-semibold text-gray-600">{picked.length} selected — only these dishes are shown on the menu page.</p>
          <div className="mt-1.5 max-h-56 space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2">
            {list.map((m) => (
              <label key={m.id} className="flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 text-sm text-black hover:bg-gray-50">
                <input type="checkbox" checked={picked.includes(m.id)} onChange={() => toggleDish(m.id)} />
                {m.image ? <img src={m.image} alt="" className="h-7 w-7 rounded object-cover" /> : <span className="h-7 w-7 rounded bg-gray-100" />}
                <span className="flex-1 truncate">{m.name}</span>
                <span className="text-[11px] text-gray-500">{catName(m.category)}</span>
                {!m.is_available && <span className="rounded bg-gray-200 px-1.5 text-[10px] font-bold text-gray-600">hidden</span>}
              </label>
            ))}
            {!list.length && <p className="px-2 py-3 text-xs text-gray-500">No dishes match.</p>}
          </div>
        </div>
      )}

      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-gray-600">
        Link:
        <a href={heroButtonHref({ buttonLink: banner.buttonLink, buttonTarget: target })} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono font-semibold text-[#C80000] hover:underline">
          {heroButtonHref({ buttonLink: banner.buttonLink, buttonTarget: target })} <ExternalLink className="h-3 w-3" />
        </a>
      </p>
    </div>
  )
}

export default function HeroSlideEditor({
  banner,
  index,
  total,
  categories,
  menuItems,
  onChange,
  onMove,
  onDelete,
}: {
  banner: HeroBannerItem
  index: number
  total: number
  categories: DbCategory[]
  menuItems: DbMenuItem[]
  onChange: (patch: Partial<HeroBannerItem>) => void
  onMove: (dir: -1 | 1) => void
  onDelete?: () => void
}) {
  const isArtwork = banner.variant === 'image'
  const hasCustomAnimation = !!banner.textBands?.length

  // A new artwork means the measured text strips / button spot no longer line up — drop them.
  const setArtwork = (url: string) =>
    onChange(
      url === banner.desktopImage ? { desktopImage: url } : { desktopImage: url, textBands: undefined, buttonRect: undefined, photoFrom: undefined },
    )

  return (
    <div className={`rounded-xl border p-4 ${banner.isActive ? 'border-gray-200' : 'border-dashed border-gray-300 bg-gray-50/60'}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded bg-[#FFD21F] text-xs font-bold text-black">{index + 1}</span>
          <span className="text-sm font-bold text-black">Slide #{index + 1}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${isArtwork ? 'bg-black text-[#FFD21F]' : 'bg-[#C80000] text-white'}`}>
            {isArtwork ? 'Artwork' : 'Classic'}
          </span>
          {!banner.isActive && <span className="text-[11px] font-semibold text-gray-500">(not shown)</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} title="Move up" className="rounded border border-gray-300 bg-white p-1.5 text-black hover:bg-gray-100 disabled:opacity-40">
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} title="Move down" className="rounded border border-gray-300 bg-white p-1.5 text-black hover:bg-gray-100 disabled:opacity-40">
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <label className="ml-2 flex items-center gap-2 text-xs font-semibold text-black">
            <input type="checkbox" checked={banner.isActive} onChange={(e) => onChange({ isActive: e.target.checked })} />
            Active
          </label>
          {onDelete && (
            <button type="button" onClick={onDelete} className="ml-1 text-[#C80000] hover:underline" title="Delete slide">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Slide type">
          <select value={isArtwork ? 'image' : 'classic'} onChange={(e) => onChange({ variant: e.target.value as 'image' | 'classic' })} className={`${input} bg-white`}>
            <option value="image">Artwork — full designed image</option>
            <option value="classic">Classic — red layout with editable text</option>
          </select>
        </Field>
        <Field label="Stay on screen (seconds)" hint="Time the slide holds after its entrance animation, before sliding to the next.">
          <input type="number" min={2} max={30} step={0.5} value={banner.holdSeconds ?? 5} onChange={(e) => onChange({ holdSeconds: Math.max(2, Number(e.target.value) || 5) })} className={input} />
        </Field>

        <Field label="Button Text">
          <input value={banner.buttonText} onChange={(e) => onChange({ buttonText: e.target.value })} className={input} />
        </Field>
        <div className="hidden sm:block" />

        <ButtonTargetPicker banner={banner} categories={categories} menuItems={menuItems} onChange={(t) => onChange({ buttonTarget: t, buttonLink: t.type === 'custom' ? t.link : banner.buttonLink })} />

        {isArtwork ? (
          <>
            <Field label="Heading / alt text (for Google & screen readers)">
              <input value={banner.mainHeading} onChange={(e) => onChange({ mainHeading: e.target.value })} className={input} />
            </Field>
            <Field label="Sub-heading / alt text">
              <input value={banner.nepaliHeading} onChange={(e) => onChange({ nepaliHeading: e.target.value })} className={input} />
            </Field>
            <Field label="Hide top of image (%)" hint="Use if the artwork has a mock navbar painted at the top. The built-in slides use 11.69.">
              <input type="number" min={0} max={40} step={0.1} value={banner.cropTop ?? 0} onChange={(e) => onChange({ cropTop: Math.min(40, Math.max(0, Number(e.target.value) || 0)) })} className={input} />
            </Field>
            <Field label="Ambient effect">
              <select value={banner.fxPreset ?? 'none'} onChange={(e) => onChange({ fxPreset: e.target.value as HeroFxPreset })} className={`${input} bg-white`}>
                <option value="coal-smoke">Glowing coals, smoke & embers</option>
                <option value="lantern-steam">Warm lanterns & food steam</option>
                <option value="none">None</option>
              </select>
            </Field>
            <ImageUploader label="Artwork (desktop) — wide image" value={banner.desktopImage} onChange={setArtwork} folder="hero" />
            <ImageUploader label="Artwork (mobile, optional)" value={banner.mobileImage} onChange={(url) => onChange({ mobileImage: url })} folder="hero" />
            <p className="rounded-lg bg-gray-50 px-3 py-2 text-[11px] text-gray-600 sm:col-span-2">
              {hasCustomAnimation
                ? 'This artwork has a line-by-line text animation and the Explore Menu button is placed exactly over the painted one.'
                : 'Uploaded artwork gets a cinematic focus-in animation, and the Explore Menu button is placed at the bottom-left.'}
            </p>
          </>
        ) : (
          <>
            <Field label="Subtitle">
              <input value={banner.subtitle} onChange={(e) => onChange({ subtitle: e.target.value })} className={input} />
            </Field>
            <Field label="Brand Title">
              <input value={banner.brandTitle} onChange={(e) => onChange({ brandTitle: e.target.value })} className={input} />
            </Field>
            <Field label="Brand Accent (Yellow)">
              <input value={banner.brandAccent} onChange={(e) => onChange({ brandAccent: e.target.value })} className={input} />
            </Field>
            <Field label="Main Heading (Line 1)">
              <input value={banner.mainHeading} onChange={(e) => onChange({ mainHeading: e.target.value })} className={input} />
            </Field>
            <Field label="Nepali Highlight Heading (Line 2)">
              <input value={banner.nepaliHeading} onChange={(e) => onChange({ nepaliHeading: e.target.value })} className={input} />
            </Field>
            <Field label="Tagline (optional, small line under the heading)">
              <input value={banner.tagline ?? ''} onChange={(e) => onChange({ tagline: e.target.value || undefined })} className={input} />
            </Field>
            <Field label="Photo effect">
              <select value={banner.fxPreset && ['grill', 'food-steam', 'none'].includes(banner.fxPreset) ? banner.fxPreset : 'grill'} onChange={(e) => onChange({ fxPreset: e.target.value as HeroFxPreset })} className={`${input} bg-white`}>
                <option value="grill">Charcoal grill glow, smoke & embers (original slide)</option>
                <option value="food-steam">Soft food steam (cut-out photos)</option>
                <option value="none">None</option>
              </select>
            </Field>
            <div className="hidden sm:block" />
            <ImageUploader label="Desktop Photo (transparent PNG/WebP works best)" value={banner.desktopImage} onChange={(url) => onChange({ desktopImage: url, mobileImage: url })} folder="hero" />
            <ImageUploader label="Mobile Photo (optional)" value={banner.mobileImage} onChange={(url) => onChange({ mobileImage: url })} folder="hero" />
          </>
        )}
      </div>
    </div>
  )
}

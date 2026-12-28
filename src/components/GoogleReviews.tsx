import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, PenLine, Quote, Star } from 'lucide-react'
import { useSiteStore, type DbReview } from '../lib/siteStore'
import { MAIN_MAP_LINK } from '../lib/defaultData'
import { ease } from './ui'

const AVATAR_COLORS = ['#C80000', '#1A73E8', '#188038', '#E37400', '#8430CE', '#D01884', '#007B83']

/** Google's four-colour "G". */
export function GoogleG({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - n + 1))
        return (
          <span key={n} className={`relative ${size}`}>
            <Star className={`absolute inset-0 ${size} fill-black/10 text-black/10`} aria-hidden />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} fill-[#FBBC04] text-[#FBBC04]`} aria-hidden />
            </span>
          </span>
        )
      })}
    </span>
  )
}

function ReviewCard({ r, index }: { r: DbReview; index: number }) {
  const [open, setOpen] = useState(false)
  const long = r.review_text.length > 170
  const color = AVATAR_COLORS[(r.customer_name.charCodeAt(0) || 0) % AVATAR_COLORS.length]
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index, 4) * 0.08, ease }}
      className="group relative flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-black/[0.05] bg-white p-6 shadow-[0_18px_44px_-26px_rgba(60,20,0,0.4)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_54px_-26px_rgba(160,0,0,0.45)] sm:w-[350px] lg:w-[370px]"
    >
      {/* top accent bar in Google colours */}
      <span aria-hidden className="absolute inset-x-0 top-0 flex h-1">
        <span className="flex-1 bg-[#4285F4]" />
        <span className="flex-1 bg-[#EA4335]" />
        <span className="flex-1 bg-[#FBBC04]" />
        <span className="flex-1 bg-[#34A853]" />
      </span>
      <Quote aria-hidden className="absolute bottom-4 right-5 h-14 w-14 rotate-180 text-brand/[0.07] transition group-hover:text-brand/[0.12]" />

      <div className="flex items-center gap-3">
        {r.photo ? (
          <img src={r.photo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-lg font-bold text-white" style={{ background: color }} aria-hidden>
            {r.customer_name.trim()[0]?.toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-coal">{r.customer_name}</p>
          {r.role && <p className="truncate text-xs text-ink/55">{r.role}</p>}
        </div>
        <GoogleG className="h-6 w-6 shrink-0" />
      </div>
      <div className="mt-4">
        <Stars value={r.rating} />
      </div>
      <p className={`relative mt-3 text-[15px] leading-relaxed text-ink/80 ${open ? '' : 'line-clamp-5'}`}>{r.review_text}</p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} className="relative mt-2 self-start text-sm font-semibold text-[#1A73E8] hover:underline">
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </motion.article>
  )
}

/**
 * SAMPLE CONTENT — placeholder reviews, shown only while no real review is approved in Admin → Reviews.
 * They disappear automatically as soon as one real review is approved. Replace them before launch.
 */
const SAMPLE_REVIEWS: DbReview[] = [
  { name: 'Aarav S.', role: 'Local Guide · 2 weeks ago', rating: 5, text: 'Best chicken sekuwa I have had in Kathmandu! The charcoal smell, the spice and the softness of the meat were perfect. Staff were friendly and the food came out hot and fast.' },
  { name: 'Sita K.', role: '1 month ago', rating: 5, text: 'Came with the whole family on a Saturday evening. Fish tash was crispy outside and juicy inside, and the momo were great too. Cosy place with a really warm vibe.' },
  { name: 'Bikash T.', role: 'Local Guide · 3 weeks ago', rating: 5, text: 'Jhaneko sekuwa set is a must-try. Generous portions, proper achar and very reasonable for the quality. Will definitely come back with friends.' },
  { name: 'Nisha M.', role: '2 months ago', rating: 4, text: 'Tasty smoky sekuwa and quick service. It gets busy on weekends so come a little early, but the food is worth the wait.' },
  { name: 'Rohan G.', role: '5 days ago', rating: 5, text: 'Ordered the 1 kg chicken sekuwa for a get-together and everyone loved it. Perfectly grilled on koila, not oily at all. Highly recommended!' },
  { name: 'Priya B.', role: 'Local Guide · 1 month ago', rating: 5, text: 'Clean place, polite staff and authentic Nepali taste. The sekuwa reminded me of home, and the chilli dip is amazing.' },
].map((r, i) => ({
  id: `sample-${i}`,
  customer_name: r.name,
  role: r.role,
  photo: '',
  rating: r.rating,
  review_text: r.text,
  status: 'approved' as const,
  show_on_homepage: true,
  is_visible: true,
  display_order: i,
}))

/** Google-style reviews: rating summary + auto-sliding review cards (reviews are managed in Admin → Reviews). */
export default function GoogleReviews({ className = 'bg-page' }: { className?: string }) {
  const { reviews, siteSettings } = useSiteStore()
  const real = reviews.filter((r) => r.status === 'approved' && r.is_visible).sort((a, b) => a.display_order - b.display_order)
  const list = real.length ? real : SAMPLE_REVIEWS
  const url = siteSettings.googleReviewsUrl || MAIN_MAP_LINK
  const rating = Number(siteSettings.googleRating) || 0
  const count = Number(siteSettings.googleReviewCount) || 0
  const track = useRef<HTMLDivElement>(null)
  const [canScroll, setCanScroll] = useState(false)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  const step = () => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    if (!el || !first) return 1
    return first.getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 20)
  }

  useEffect(() => {
    const el = track.current
    if (!el) return
    const check = () => setCanScroll(el.scrollWidth > el.clientWidth + 4)
    const onScroll = () => setActive(Math.min(list.length - 1, Math.round(el.scrollLeft / step())))
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      el.removeEventListener('scroll', onScroll)
    }
  }, [list.length])

  const goTo = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: 'smooth' })
  const scroll = (dir: -1 | 1) => {
    const el = track.current
    if (!el) return
    if (dir === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) return goTo(0)
    el.scrollBy({ left: dir * step(), behavior: 'smooth' })
  }

  // gentle auto-slide; pauses on hover/touch and while the tab is hidden
  useEffect(() => {
    if (!canScroll || paused) return
    const t = setInterval(() => {
      if (!document.hidden) scroll(1)
    }, 4500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canScroll, paused])

  return (
    <section className={`relative overflow-hidden py-14 md:py-20 ${className}`} aria-labelledby="google-reviews-heading">
      {/* soft decorative glows */}
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#FFC727]/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand/10 blur-3xl" />

      <div className="container-x relative">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease }}>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand shadow-sm">
              <GoogleG className="h-4 w-4" /> Google Reviews
            </p>
            <h2 id="google-reviews-heading" className="mt-4 font-serif text-[32px] font-bold leading-[1.1] text-coal sm:text-5xl lg:text-[56px]">
              What our guests
              <br />
              <span className="text-brand">say about us</span>
            </h2>
            <span aria-hidden className="mt-4 block h-[3px] w-14 rounded-full bg-gold" />
          </motion.div>

          {/* rating summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
            className="flex w-full flex-col gap-4 rounded-3xl border border-black/[0.05] bg-white p-5 shadow-[0_18px_44px_-26px_rgba(60,20,0,0.4)] sm:w-auto sm:flex-row sm:items-center sm:gap-6 sm:p-6"
          >
            <div className="flex items-center gap-4">
              <GoogleG className="h-12 w-12 shrink-0" />
              <div>
                {rating > 0 ? (
                  <>
                    <p className="flex items-center gap-2">
                      <span className="text-3xl font-extrabold leading-none text-coal">{rating.toFixed(1)}</span>
                      <Stars value={rating} size="h-5 w-5" />
                    </p>
                    {count > 0 && <p className="mt-1 text-sm text-ink/60">Based on {count.toLocaleString()} Google reviews</p>}
                  </>
                ) : (
                  <>
                    <p className="text-lg font-extrabold leading-tight text-coal">Rated by our guests</p>
                    <p className="mt-0.5 text-sm text-ink/60">on Google Maps</p>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_18px_-8px_rgba(26,115,232,0.7)] transition hover:-translate-y-0.5 hover:bg-[#1765CC]">
                <PenLine className="h-4 w-4" aria-hidden /> Write a review
              </a>
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-bold text-coal transition hover:border-[#1A73E8] hover:text-[#1A73E8]">
                See all <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </motion.div>
        </div>

        <div className="relative mt-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)}>
          {canScroll && (
            <>
              <button type="button" onClick={() => scroll(-1)} aria-label="Previous reviews" className="absolute -left-3 top-[45%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-coal shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-brand md:grid">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button type="button" onClick={() => scroll(1)} aria-label="More reviews" className="absolute -right-3 top-[45%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-coal shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-brand md:grid">
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          <div
            ref={track}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 items-stretch gap-4 overflow-x-auto px-5 pb-6 pt-2 [scrollbar-width:none] sm:gap-5 md:mx-0 md:scroll-px-1 md:px-1 [&::-webkit-scrollbar]:hidden"
            data-lenis-prevent-wheel
          >
            {list.map((r, i) => (
              <ReviewCard key={r.id} r={r} index={i} />
            ))}
          </div>
          {canScroll && (
            <div className="mt-1 flex justify-center gap-2" role="tablist" aria-label="Reviews">
              {list.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show review ${i + 1}`}
                  onClick={() => goTo(i)}
                  className="relative h-2.5 rounded-full transition-all duration-300 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-['']"
                  style={{ width: i === active ? 26 : 10, background: i === active ? '#C40000' : '#EAD3BF' }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

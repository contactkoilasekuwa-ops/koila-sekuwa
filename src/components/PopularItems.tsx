import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Crown, Flame, Heart, Star } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { ease } from './ui'

const MAROON = '#4A0A0A'
const RED = '#A30000'
const RED_TEXT = '#C40000'
const YELLOW = '#FFD21F'

const BADGE_ICON: Record<string, typeof Star> = {
  'Best Seller': Crown,
  "Chef's Pick": Crown,
  Spicy: Flame,
  'Must Try': Flame,
}

const gapOf = (el: HTMLElement) => parseFloat(getComputedStyle(el).columnGap) || 20

/* ---------- section ---------- */
export default function PopularItems() {
  const { menuItems, popularConfig, siteSettings } = useSiteStore()
  const showPrices = siteSettings.showPrices !== false
  const marked = menuItems.filter((m) => m.is_popular && m.is_available).sort((a, b) => a.popular_order - b.popular_order)
  // Fewer than 4 marked popular → top up with other available dishes (best sellers first) so the row never looks empty.
  const fill =
    marked.length >= 4
      ? []
      : menuItems
          .filter((m) => m.is_available && !m.is_popular)
          .sort((a, b) => Number(b.bestseller) - Number(a.bestseller))
          .slice(0, 4 - marked.length)
  const POPULAR = [...marked, ...fill]
    .map((m) => ({
      item: {
        id: m.id,
        name: m.name,
        category: m.category,
        price: m.discount_price ?? m.price,
        veg: m.veg,
        bestseller: m.bestseller,
        spicy: m.spice_level,
        image: m.image,
        desc: m.description,
      },
      image: m.image || '/images/skewers-grill.jpg',
      alt: m.name,
      badge: m.popular_badge || 'Popular',
      Icon: BADGE_ICON[m.popular_badge] ?? Star,
      rating: m.popular_rating || 4.8,
      reviews: m.popular_reviews || 50,
    }))

  const [activeCard, setActiveCard] = useState(0)
  const [liked, setLiked] = useState<Record<number, boolean>>({})
  const track = useRef<HTMLDivElement>(null)

  /* keep active dot in sync as the user scrolls horizontally */
  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => {
      if (el.scrollWidth <= el.clientWidth + 4) return
      const w = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth
      setActiveCard(Math.min(POPULAR.length - 1, Math.round(el.scrollLeft / (w + gapOf(el)))))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const scrollByCards = (dir: -1 | 1) => {
    const el = track.current
    if (!el) return
    const w = el.firstElementChild?.getBoundingClientRect().width ?? 310
    el.scrollBy({ left: dir * (w + gapOf(el)), behavior: 'smooth' })
  }

  const goTo = (i: number) => {
    setActiveCard(i)
    const el = track.current
    const card = el?.children[i] as HTMLElement | undefined
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }

  return (
    <section className="relative overflow-hidden bg-page pb-16 pt-8 md:pb-20 md:pt-10">
      <div className="relative mx-auto max-w-[1320px] px-5 md:px-8">
        {/* ---------- heading ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
          className="flex flex-col items-center"
        >
          <div className="flex items-center gap-4 md:gap-6">
            <span aria-hidden className="h-1 w-6 rounded-full sm:w-10 md:w-20" style={{ background: YELLOW }} />
            <h2 className="whitespace-nowrap font-sans text-[30px] font-extrabold leading-none sm:text-[38px] md:text-[52px]" style={{ color: MAROON }}>
              {popularConfig.headingPrefix} <span style={{ color: RED_TEXT }}>{popularConfig.headingAccent}</span>
            </h2>
            <span aria-hidden className="h-1 w-6 rounded-full sm:w-10 md:w-20" style={{ background: YELLOW }} />
          </div>
        </motion.div>

        {/* ---------- scrollable cards ---------- */}
        <div className="relative mt-10">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label="Scroll popular items left"
            className="absolute -left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-coal shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-[#C40000] md:grid"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label="Scroll popular items right"
            className="absolute -right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-coal shadow-lg ring-1 ring-black/10 transition hover:scale-105 hover:text-[#C40000] md:grid"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div
            ref={track}
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 pt-2 sm:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-2"
            data-lenis-prevent-wheel
          >
            {POPULAR.map(({ item, image, alt, badge, Icon, rating, reviews }, i) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: Math.min(i, 4) * 0.08, ease }}
                onMouseEnter={() => setActiveCard(i)}
                className={`group relative flex w-[calc(50%-6px)] shrink-0 snap-start flex-col rounded-[20px] bg-white p-1.5 sm:rounded-[26px] sm:p-2.5 shadow-[0_16px_40px_-22px_rgba(110,20,0,0.45)] ring-1 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-22px_rgba(160,0,0,0.5)] sm:w-[295px] md:w-[305px] lg:w-[315px] ${
                  i === activeCard ? 'ring-[#C40000]/25' : 'ring-black/[0.04]'
                }`}
              >
                <Link to={`/menu?q=${encodeURIComponent(item.name)}`} className="block flex-1 rounded-[20px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C40000]/30">
                  <div className="relative h-[140px] overflow-hidden rounded-[16px] bg-coal/5 sm:h-[240px] sm:rounded-[20px]">
                    <img
                      src={image}
                      alt={alt}
                      width={1100}
                      height={900}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold shadow-md sm:left-3 sm:top-3 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-sm" style={{ background: YELLOW, color: MAROON }}>
                      <Icon className="h-3 w-3 fill-[#C40000] text-[#C40000] sm:h-4 sm:w-4" aria-hidden />
                      {badge}
                    </span>
                  </div>
                  <h3 className="line-clamp-2 px-1.5 pt-2.5 text-[13px] font-extrabold leading-tight text-coal sm:truncate sm:px-3 sm:pt-4 sm:text-[21px]">{item.name}</h3>
                  <p className="mt-1.5 hidden px-3 text-sm leading-relaxed text-ink/70 sm:line-clamp-2">{item.desc}</p>
                </Link>

                {showPrices && <div className="mt-2 flex items-center justify-between px-1.5 pb-1 sm:mt-3 sm:px-3">
                  <span className="rounded-full bg-[#FDE4DC] px-2.5 py-1 text-sm font-extrabold sm:px-4 sm:py-1.5 sm:text-xl" style={{ color: RED_TEXT }}>
                    NRS {item.price}
                  </span>
                </div>}

                <div className="flex items-center justify-between gap-1 px-1.5 pb-1.5 pt-1.5 sm:px-3 sm:pb-2.5 sm:pt-2">
                  <div className="flex items-center gap-0.5 sm:gap-1" aria-label={`Rated ${rating} out of 5 from ${reviews} reviews`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3 w-3 sm:h-4 sm:w-4 ${n <= Math.round(rating) ? 'fill-[#FFB800] text-[#FFB800]' : 'fill-black/10 text-black/10'}`}
                        aria-hidden
                      />
                    ))}
                    <span className="ml-0.5 text-[10px] font-semibold text-ink/60 sm:ml-1 sm:text-xs">({reviews})</span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setLiked((l) => ({ ...l, [item.id]: !l[item.id] }))}
                    aria-pressed={!!liked[item.id]}
                    aria-label={liked[item.id] ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFF5F2] transition hover:bg-[#FDE4DC] sm:h-10 sm:w-10"
                  >
                    <Heart className={`h-4 w-4 transition sm:h-6 sm:w-6 ${liked[item.id] ? 'fill-[#C40000]' : ''}`} style={{ color: RED_TEXT }} strokeWidth={2.2} />
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* dots */}
        <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Popular items">
          {POPULAR.map((p, i) => (
            <button
              key={p.item.id}
              role="tab"
              aria-selected={i === activeCard}
              aria-label={`Show ${p.item.name}`}
              onClick={() => goTo(i)}
              className="relative h-3 rounded-full transition-all duration-300 before:absolute before:-inset-x-1 before:-inset-y-3 before:content-['']"
              style={{ width: i === activeCard ? 26 : 12, background: i === activeCard ? RED_TEXT : '#EAD3BF' }}
            />
          ))}
        </div>

        <div className="mt-7 flex justify-center sm:mt-9">
          <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
            <Link
              to={popularConfig.buttonLink || '/menu'}
              className="group inline-flex items-center gap-2.5 rounded-full px-8 py-3 text-base font-extrabold text-white shadow-[0_5px_0_-1px_#6E0000,0_12px_22px_-12px_rgba(110,0,0,0.7)] sm:gap-4 sm:px-14 sm:py-4 sm:text-xl sm:shadow-[0_8px_0_-2px_#6E0000,0_18px_30px_-14px_rgba(110,0,0,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C40000]/30 md:text-2xl"
              style={{ background: `linear-gradient(180deg, #B00000, ${RED})` }}
            >
              {popularConfig.buttonText || 'View All'}
              <ArrowRight className="h-5 w-5 transition-transform sm:h-6 sm:w-6 duration-300 group-hover:translate-x-1.5" strokeWidth={2.6} aria-hidden />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

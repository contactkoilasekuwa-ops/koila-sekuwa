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

/* ---------- section ---------- */
export default function PopularItems() {
  const { menuItems, popularConfig } = useSiteStore()
  const POPULAR = menuItems
    .filter((m) => m.is_popular && m.is_available)
    .sort((a, b) => a.popular_order - b.popular_order)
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
      setActiveCard(Math.min(POPULAR.length - 1, Math.round(el.scrollLeft / (w + 20))))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const scrollByCards = (dir: -1 | 1) => {
    const el = track.current
    if (!el) return
    const w = el.firstElementChild?.getBoundingClientRect().width ?? 310
    el.scrollBy({ left: dir * (w + 20), behavior: 'smooth' })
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
            className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-2"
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
                className={`group relative flex w-[275px] shrink-0 snap-start flex-col rounded-[26px] bg-white p-2.5 shadow-[0_16px_40px_-22px_rgba(110,20,0,0.45)] ring-1 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-22px_rgba(160,0,0,0.5)] sm:w-[295px] md:w-[305px] lg:w-[315px] ${
                  i === activeCard ? 'ring-[#C40000]/25' : 'ring-black/[0.04]'
                }`}
              >
                <Link to={`/menu?q=${encodeURIComponent(item.name)}`} className="block flex-1 rounded-[20px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C40000]/30">
                  <div className="relative h-[225px] overflow-hidden rounded-[20px] bg-coal/5 sm:h-[240px]">
                    <img
                      src={image}
                      alt={alt}
                      width={1100}
                      height={900}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-md sm:text-sm" style={{ background: YELLOW, color: MAROON }}>
                      <Icon className="h-4 w-4 fill-[#C40000] text-[#C40000]" aria-hidden />
                      {badge}
                    </span>
                  </div>
                  <h3 className="truncate px-3 pt-4 text-[19px] font-extrabold leading-tight text-coal sm:text-[21px]">{item.name}</h3>
                  <p className="mt-1.5 line-clamp-2 px-3 text-sm leading-relaxed text-ink/70">{item.desc}</p>
                </Link>

                <div className="mt-3 flex items-center justify-between px-3 pb-1">
                  <span className="rounded-full bg-[#FDE4DC] px-4 py-1.5 text-lg font-extrabold sm:text-xl" style={{ color: RED_TEXT }}>
                    NRS {item.price}
                  </span>
                </div>

                <div className="flex items-center justify-between px-3 pb-2.5 pt-2">
                  <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5 from ${reviews} reviews`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-4 w-4 ${n <= Math.round(rating) ? 'fill-[#FFB800] text-[#FFB800]' : 'fill-black/10 text-black/10'}`}
                        aria-hidden
                      />
                    ))}
                    <span className="ml-1 text-xs font-semibold text-ink/60">({reviews})</span>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setLiked((l) => ({ ...l, [item.id]: !l[item.id] }))}
                    aria-pressed={!!liked[item.id]}
                    aria-label={liked[item.id] ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`}
                    className="grid h-10 w-10 place-items-center rounded-full bg-[#FFF5F2] transition hover:bg-[#FDE4DC]"
                  >
                    <Heart className={`h-5 w-5 transition sm:h-6 sm:w-6 ${liked[item.id] ? 'fill-[#C40000]' : ''}`} style={{ color: RED_TEXT }} strokeWidth={2.2} />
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
              className="h-3 rounded-full transition-all duration-300"
              style={{ width: i === activeCard ? 26 : 12, background: i === activeCard ? RED_TEXT : '#EAD3BF' }}
            />
          ))}
        </div>

        <div className="mt-9 flex justify-center">
          <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
            <Link
              to={popularConfig.buttonLink || '/menu'}
              className="group inline-flex items-center gap-4 rounded-full px-14 py-4 text-xl font-extrabold text-white shadow-[0_8px_0_-2px_#6E0000,0_18px_30px_-14px_rgba(110,0,0,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C40000]/30 md:text-2xl"
              style={{ background: `linear-gradient(180deg, #B00000, ${RED})` }}
            >
              {popularConfig.buttonText || 'View All'}
              <ArrowRight className="h-6 w-6 transition-transform duration-300 group-hover:translate-x-1.5" strokeWidth={2.6} aria-hidden />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

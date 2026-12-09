import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Quote,
  Star,
  UtensilsCrossed,
} from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { Magnetic, MenuCard, Reveal, SectionTitle, ease, fadeUp, stagger } from '../components/ui'
import HeroBanner from '../components/HeroBanner'
import PopularItems from '../components/PopularItems'
import AboutStory from '../components/AboutStory'
import OurLocation from '../components/OurLocation'

/* ================= OFFERS (BBK style) ================= */
function Offers() {
  const { offers, sectionsMeta } = useSiteStore()
  
  console.log('🔥 OFFERS COMPONENT:', {
    timestamp: new Date().toISOString(),
    totalOffers: offers.length,
    offersData: offers,
    offersWithIsActive: offers.map(o => ({ title: o.title, is_active: o.is_active, type: typeof o.is_active }))
  })
  
  const activeOffers = offers.filter((o) => {
    console.log('  Filtering offer:', o.title, 'is_active:', o.is_active, 'type:', typeof o.is_active)
    return o.is_active
  })
  
  console.log('🔥 ACTIVE OFFERS:', {
    activeCount: activeOffers.length,
    activeOffers: activeOffers
  })
  
  const [copied, setCopied] = useState<string | null>(null)
  const copy = (c: string) => {
    navigator.clipboard?.writeText(c).catch(() => {})
    setCopied(c)
    setTimeout(() => setCopied(null), 1600)
  }
  
  if (!activeOffers.length) {
    console.log('⚠️ OFFERS: Returning null because activeOffers.length = 0')
    return null
  }
  return (
    <section className="pb-4 pt-2 md:pb-6">
      <div className="container-x">
        <Reveal className="flex items-end justify-between gap-3">
          <h2 className="text-2xl font-extrabold text-coal sm:text-3xl md:text-4xl">{sectionsMeta.offersHeading}</h2>
          <p className="text-xs text-ink/50 sm:text-sm">{sectionsMeta.offersHint}</p>
        </Reveal>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4" data-lenis-prevent-wheel>
          {activeOffers.map((o) => (
            <motion.button
              variants={fadeUp}
              key={o.id}
              onClick={() => copy(o.code)}
              whileHover={{ y: -6 }}
              className={`group relative flex w-[84vw] max-w-[330px] shrink-0 snap-start items-center gap-3 overflow-hidden rounded-2xl px-4 py-3.5 text-left shadow-lg sm:w-auto sm:min-w-[340px] sm:max-w-none sm:gap-4 sm:px-5 sm:py-4 ${o.tone === 'red' ? 'bg-maroon text-white' : 'bg-gold text-coal'}`}
            >
              <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10" />
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full sm:h-11 sm:w-11 ${o.tone === 'red' ? 'bg-white/15' : 'bg-white/40'}`}>
                <BadgePercent className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold leading-snug sm:text-base">{o.title}</span>
                <span className="block text-xs leading-snug opacity-80 sm:text-sm">{o.subtitle}</span>
              </span>
              <span className={`flex shrink-0 items-center gap-1 rounded-lg border border-dashed px-2 py-1 text-[11px] font-bold sm:text-xs ${o.tone === 'red' ? 'border-white/40' : 'border-coal/40'}`}>
                <Copy className="h-3 w-3" /> {copied === o.code ? 'Copied!' : o.code}
              </span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ================= BESTSELLERS ================= */
function Bestsellers() {
  const { menuItems, bestsellersConfig } = useSiteStore()
  const tabs = [
    { id: 'best', label: 'Best Sellers' },
    { id: 'sekuwa', label: 'Sekuwa' },
    { id: 'jhaneko', label: 'Jhaneko Sets' },
    { id: 'momo', label: 'Momo' },
  ]
  const [tab, setTab] = useState('best')
  const available = menuItems.filter((m) => m.is_available)
  const items = (tab === 'best' ? available.filter((m) => m.bestseller) : available.filter((m) => m.category === tab))
    .slice(0, 8)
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
    }))
  return (
    <section className="pattern-dots relative bg-cream pb-10 pt-20 md:pb-12 md:pt-24">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <SectionTitle eyebrow={bestsellersConfig.eyebrow} title={bestsellersConfig.heading} accent={bestsellersConfig.accent} />
          <Reveal className="flex flex-wrap gap-2 rounded-full bg-white p-1.5 shadow-sm">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'text-white' : 'text-coal hover:text-brand'}`}>
                {tab === t.id && <motion.span layoutId="best-tab" className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </Reveal>
        </div>
        <motion.div layout className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((m, i) => (
              <MenuCard key={m.id} item={m} index={i} showDesc={false} />
            ))}
          </AnimatePresence>
        </motion.div>
        <Reveal className="mt-12 text-center">
          <Magnetic>
            <Link to={bestsellersConfig.buttonLink || '/menu'} className="inline-flex items-center gap-3 rounded-full bg-coal px-8 py-4 font-bold text-white transition hover:bg-brand">
              <UtensilsCrossed className="h-5 w-5" /> {bestsellersConfig.buttonText || 'View Full Menu'}
            </Link>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  )
}

/* ================= BLOG PREVIEW ================= */
function BlogPreview() {
  const { articles, sectionsMeta } = useSiteStore()
  const published = articles.filter((a) => a.status === 'published')
  const feat = published.find((a) => a.is_featured) ?? published[0]
  if (!feat) return null
  return (
    <section className="bg-page py-24 md:py-32">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle eyebrow={sectionsMeta.blogEyebrow} title={sectionsMeta.blogHeading} accent={sectionsMeta.blogAccent} />
          <Reveal>
            <Link to="/blog" className="group inline-flex items-center gap-2 font-bold text-brand">
              {sectionsMeta.blogButtonText} <ArrowRight className="h-5 w-5 transition group-hover:translate-x-2" />
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <Link to={`/blog/${feat.slug}`} className="group mt-14 grid overflow-hidden rounded-[32px] bg-coal text-white lg:grid-cols-2">
            <div className="relative h-72 overflow-hidden lg:h-full">
              <img src={feat.cover_image} alt={feat.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <span className="absolute left-5 top-5 rounded-full bg-gold px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-coal">Featured</span>
            </div>
            <div className="flex flex-col justify-center p-8 md:p-14">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{feat.tag}</p>
              <h3 className="mt-4 font-serif text-3xl leading-tight md:text-4xl lg:text-5xl">{feat.title}</h3>
              <p className="mt-5 text-lg text-white/70">{feat.excerpt}</p>
              <div className="mt-8 flex items-center gap-6 text-sm text-white/50">
                <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{feat.published_at}</span>
                <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{feat.read_time}</span>
              </div>
              <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold transition group-hover:bg-white group-hover:text-brand">
                Read article <ArrowUpRight className="h-5 w-5 transition group-hover:rotate-45" />
              </span>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

/* ================= TESTIMONIALS ================= */
function Testimonials() {
  const { reviews, sectionsMeta } = useSiteStore()
  const list = reviews.filter((r) => r.status === 'approved' && r.is_visible && r.show_on_homepage)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!list.length) return
    const t = setInterval(() => setI((p) => (p + 1) % list.length), 5500)
    return () => clearInterval(t)
  }, [list.length])
  if (!list.length) return null
  const t = list[i % list.length]
  return (
    <section className="relative overflow-hidden bg-brand py-24 text-white md:py-32">
      <div className="absolute -left-20 top-10 h-80 w-80 rounded-full bg-gold/30 blur-3xl" />
      <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-maroon/60 blur-3xl" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionTitle eyebrow={sectionsMeta.testimonialsEyebrow} title={sectionsMeta.testimonialsHeading} accent={sectionsMeta.testimonialsAccent} light />
          <div className="mt-10 flex gap-3">
            <button onClick={() => setI((i - 1 + list.length) % list.length)} aria-label="Previous" className="grid h-14 w-14 place-items-center rounded-full border border-white/30 transition hover:bg-white hover:text-brand">
              <ChevronLeft />
            </button>
            <button onClick={() => setI((i + 1) % list.length)} aria-label="Next" className="grid h-14 w-14 place-items-center rounded-full bg-white text-brand transition hover:bg-gold hover:text-coal">
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="relative min-h-[320px]">
          <Quote className="absolute -top-6 left-0 h-24 w-24 text-white/15" />
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6, ease }} className="relative pt-10">
              <div className="flex gap-1">
                {Array.from({ length: t.rating }).map((_, k) => (
                  <Star key={k} className="h-5 w-5 fill-gold text-gold" />
                ))}
              </div>
              <p className="mt-6 font-serif text-2xl leading-snug md:text-4xl">“{t.review_text}”</p>
              <div className="mt-8 flex items-center gap-4">
                {t.photo ? (
                  <img src={t.photo} alt={t.customer_name} className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-gold font-round text-xl font-bold text-coal">{t.customer_name[0]}</span>
                )}
                <div>
                  <p className="text-lg font-bold">{t.customer_name}</p>
                  <p className="text-white/70">{t.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-10 flex gap-2">
            {list.map((_, k) => (
              <span key={k} className={`h-1.5 rounded-full transition-all duration-500 ${k === i % list.length ? 'w-10 bg-gold' : 'w-4 bg-white/30'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ================= GALLERY STRIP ================= */
function GalleryStrip() {
  const { gallery, sectionsMeta } = useSiteStore()
  const visible = gallery.filter((g) => g.is_visible)
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-25%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['-25%', '0%'])
  const a = visible.slice(0, 8)
  const b = visible.slice(8, 16)
  if (!visible.length) return null
  return (
    <section ref={ref} className="overflow-hidden bg-page py-24">
      <div className="container-x mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionTitle eyebrow={sectionsMeta.galleryEyebrow} title={sectionsMeta.galleryHeading} accent={sectionsMeta.galleryAccent} />
        <Reveal>
          <Link to="/gallery" className="group inline-flex items-center gap-2 font-bold text-brand">
            {sectionsMeta.galleryButtonText} <ArrowRight className="h-5 w-5 transition group-hover:translate-x-2" />
          </Link>
        </Reveal>
      </div>
      <div className="space-y-5">
        {[
          { x: x1, list: a },
          { x: x2, list: b.length ? b : a },
        ].map((row, r) => (
          <motion.div key={r} style={{ x: row.x }} className="flex w-max gap-5">
            {[...row.list, ...row.list.slice(0, 3)].map((g, i) => (
              <Link to="/gallery" key={i} className="group relative h-56 w-80 shrink-0 overflow-hidden rounded-3xl md:h-72 md:w-[420px]">
                <img src={g.image} alt={g.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-5 opacity-0 transition group-hover:opacity-100">
                  <p className="font-semibold text-white">{g.title}</p>
                </div>
              </Link>
            ))}
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { homeSections, offers, refresh } = useSiteStore()
  const ordered = [...homeSections].filter((s) => s.visible).sort((a, b) => a.order - b.order)
  
  // Debug: Log homepage data
  useEffect(() => {
    console.log('🏠 HOME DEBUG:', { 
      homeSections, 
      orderedSections: ordered,
      offersCount: offers.length,
      offersData: offers
    })
  }, [homeSections, ordered, offers])
  
  // REMOVED: Don't force refresh on every mount - this was causing the issue!
  // useEffect(() => {
  //   refresh()
  // }, [refresh])

  const renderSection = (id: string) => {
    switch (id) {
      case 'hero':
        return <HeroBanner key={id} />
      case 'offers':
        return <Offers key={id} />
      case 'popular':
        return <PopularItems key={id} />
      case 'about':
        return <AboutStory key={id} />
      case 'bestsellers':
        return <Bestsellers key={id} />
      case 'location':
        return <OurLocation key={id} />
      case 'blog':
        return <BlogPreview key={id} />
      case 'testimonials':
        return <Testimonials key={id} />
      case 'gallery':
        return <GalleryStrip key={id} />
      default:
        return null
    }
  }

  return <>{ordered.map((s) => renderSection(s.id))}</>
}

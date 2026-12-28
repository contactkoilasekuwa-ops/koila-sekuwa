import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { PageHero, SectionTitle, ease } from '../components/ui'

const CATS = ['All', 'Food', 'Ambience', 'Kitchen', 'Events']

export default function Gallery() {
  const { gallery } = useSiteStore()
  const [cat, setCat] = useState('All')
  const [idx, setIdx] = useState<number | null>(null)
  const list = gallery.filter((g) => g.is_visible && (cat === 'All' || g.category === cat))

  useEffect(() => {
    if (idx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIdx(null)
      if (e.key === 'ArrowRight') setIdx((i) => (i! + 1) % list.length)
      if (e.key === 'ArrowLeft') setIdx((i) => (i! - 1 + list.length) % list.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, list.length])

  return (
    <>
      <PageHero eyebrow="Gallery" title="Moments by the" accent="Fire" image="/images/interior-3.jpg" />
      <section className="bg-page py-24">
        <div className="container-x">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
            <SectionTitle eyebrow="Look inside" title="Food, Faces and" accent="Flames" />
            <div className="flex flex-wrap gap-2 rounded-full bg-cream p-1.5">
              {CATS.map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition ${cat === c ? 'text-white' : 'text-coal hover:text-brand'}`}>
                  {cat === c && <motion.span layoutId="gal-tab" className="absolute inset-0 rounded-full bg-brand" />}
                  <span className="relative">{c}</span>
                </button>
              ))}
            </div>
          </div>

          <motion.div layout className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
            <AnimatePresence mode="popLayout">
              {list.map((g, i) => (
                <motion.button
                  layout
                  key={g.id}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.6, delay: (i % 6) * 0.05, ease }}
                  onClick={() => setIdx(i)}
                  className="group relative mb-5 block w-full overflow-hidden rounded-3xl"
                >
                  <img src={g.image} alt={g.title} loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-110 ${i % 3 === 0 ? 'aspect-[3/4]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/3]'}`} />
                  <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/75 via-black/10 to-transparent p-5 opacity-0 transition duration-500 group-hover:opacity-100">
                    <div className="translate-y-4 text-left transition duration-500 group-hover:translate-y-0">
                      <p className="text-xs font-bold uppercase tracking-widest text-gold">{g.category}</p>
                      <p className="text-lg font-semibold text-white">{g.title}</p>
                    </div>
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-brand">
                      <Expand className="h-5 w-5" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {idx !== null && (
          <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIdx(null)} data-lenis-prevent>
            <button aria-label="Close" className="absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-white transition hover:bg-brand">
              <X />
            </button>
            <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); setIdx((idx - 1 + list.length) % list.length) }} className="absolute left-4 grid h-14 w-14 place-items-center rounded-full bg-white/10 text-white transition hover:bg-brand">
              <ChevronLeft />
            </button>
            <button aria-label="Next" onClick={(e) => { e.stopPropagation(); setIdx((idx + 1) % list.length) }} className="absolute right-4 grid h-14 w-14 place-items-center rounded-full bg-white/10 text-white transition hover:bg-brand">
              <ChevronRight />
            </button>
            <AnimatePresence mode="wait">
              <motion.figure key={idx} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.4, ease }} onClick={(e) => e.stopPropagation()} className="max-w-5xl">
                <img src={list[idx].image} alt={list[idx].title} className="max-h-[80vh] rounded-2xl object-contain" />
                <figcaption className="mt-4 text-center text-white">
                  <span className="text-gold">{list[idx].category}</span> · {list[idx].title} <span className="text-white/40">({idx + 1}/{list.length})</span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

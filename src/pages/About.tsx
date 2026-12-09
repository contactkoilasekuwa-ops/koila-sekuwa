import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Flame } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import AboutStory from '../components/AboutStory'
import { SectionTitle, ease } from '../components/ui'

export default function About() {
  const { aboutConfig } = useSiteStore()
  const TIMELINE = aboutConfig.milestones.map((m) => ({ y: m.year, t: m.title, d: m.description }))
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const line = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <>
      <div className="bg-page pt-[84px]">
        <AboutStory />
      </div>

      {/* Milestones */}
      <section className="pattern-dots bg-cream py-24 md:py-32">
        <div className="container-x">
          <SectionTitle eyebrow="Our journey" title="Milestones of" accent="Fire" center />
          <div ref={ref} className="relative mx-auto mt-20 max-w-4xl">
            <div className="absolute bottom-0 left-5 top-0 w-[3px] rounded-full bg-black/10 md:left-1/2 md:-translate-x-1/2" />
            <motion.div style={{ height: line }} className="absolute left-5 top-0 w-[3px] rounded-full bg-gradient-to-b from-gold via-flame to-brand md:left-1/2 md:-translate-x-1/2" />
            <div className="space-y-14">
              {TIMELINE.map((t, i) => (
                <div key={t.y} className={`relative grid items-center gap-6 pl-16 md:grid-cols-2 md:pl-0 ${i % 2 ? '' : 'md:[&>*:first-child]:order-2'}`}>
                  <motion.div
                    initial={{ opacity: 0, x: i % 2 ? -60 : 60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.6, ease }}
                    className={`rounded-3xl bg-white p-7 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)] ${i % 2 ? 'md:mr-12 md:text-right' : 'md:ml-12'}`}
                  >
                    <p className="font-round text-3xl font-bold text-brand">{t.y}</p>
                    <h3 className="mt-2 text-xl font-bold">{t.t}</h3>
                    <p className="mt-2 text-ink/60">{t.d}</p>
                  </motion.div>
                  <div className="hidden md:block" />
                  <motion.span
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 260, damping: 15 }}
                    className="absolute left-5 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-white ring-8 ring-cream md:left-1/2"
                  >
                    <Flame className="h-5 w-5 fill-gold text-gold" />
                  </motion.span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

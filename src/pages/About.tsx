import { motion } from 'framer-motion'
import { useSiteStore } from '../lib/siteStore'
import AboutStory from '../components/AboutStory'
import GoogleReviews from '../components/GoogleReviews'
import { Reveal, ease } from '../components/ui'
import NotFound from './NotFound'

export default function About() {
  const { aboutConfig } = useSiteStore()
  if (aboutConfig.isPageVisible === false) {
    return <NotFound />
  }
  const f = aboutConfig.founder
  const paragraphs = f.story
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <>
      <div className="bg-page pt-[84px]">
        <AboutStory />
      </div>

      {/* Founder */}
      <section className="bg-white py-20 md:py-28" aria-labelledby="founder-heading">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand md:text-sm">{f.eyebrow}</p>
              <h2 id="founder-heading" className="mt-3 font-serif text-4xl leading-[1.05] text-coal sm:text-5xl lg:text-6xl">
                {f.heading}
              </h2>
              <span aria-hidden className="mt-6 block h-[2px] w-14 bg-gold" />
            </Reveal>
            <div className="mt-6 space-y-5 text-base leading-relaxed text-ink/70 md:mt-8 md:text-lg">
              {paragraphs.map((p, i) => (
                <Reveal key={i} delay={0.08 * (i + 1)}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <motion.div
            className="relative mx-auto w-full max-w-[560px] pb-8 lg:pb-10"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.8, ease }}
          >
            {/* cut-out portrait standing in front of a brand-red panel; his head rises above it */}
            <div className="relative aspect-[4/5] w-full">
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 top-[16%] overflow-hidden rounded-[28px] shadow-[0_30px_60px_-28px_rgba(90,0,0,0.6)]"
                style={{ background: 'radial-gradient(120% 90% at 50% 15%, #E0180F 0%, #B50000 45%, #6E0000 100%)' }}
              >
                {/* warm glow behind the shoulders */}
                <div className="absolute left-1/2 top-[8%] h-[70%] w-[80%] -translate-x-1/2 rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(255,170,60,0.55), transparent 65%)' }} />
                {/* gold rings */}
                <div className="absolute -right-[18%] -top-[12%] aspect-square w-[70%] rounded-full border-[14px] border-[#FFC727]/25" />
                <div className="absolute -bottom-[20%] -left-[16%] aspect-square w-[55%] rounded-full border-[10px] border-white/10" />
              </div>
              <img
                src={f.image || '/images/founder.png'}
                alt={`${f.name}, ${f.role}`}
                loading="lazy"
                decoding="async"
                className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_18px_30px_rgba(40,0,0,0.45)]"
                draggable={false}
              />
            </div>
            <motion.div
              className="absolute bottom-0 left-4 z-10 rounded-xl border-l-[6px] border-brand bg-white px-5 py-3.5 shadow-[0_18px_40px_-16px_rgba(60,0,0,0.5)] sm:left-6 lg:-left-6 lg:px-6 lg:py-4"
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3, ease }}
            >
              <p className="text-lg font-extrabold leading-tight text-brand lg:text-xl">{f.name}</p>
              <p className="mt-0.5 text-sm font-medium text-ink/70">{f.role}</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <GoogleReviews />
    </>
  )
}

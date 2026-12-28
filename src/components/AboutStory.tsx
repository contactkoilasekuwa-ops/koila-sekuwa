import { motion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Flame } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { ease } from './ui'

const RED = '#D10000'
const INK = '#1E1412'
const YELLOW = '#FFC727'

/* Drop the cut-out photo here (transparent PNG/WebP). Until it exists, a site photo is shown instead. */
const PHOTO = '/images/our story.png'
const FALLBACK = '/images/people-dining.jpg'

function Swoosh() {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden className="absolute -bottom-3 left-[2%] h-4 w-[96%] md:-bottom-4 md:h-5">
      <motion.path
        d="M4 16 C70 6 170 2 296 9"
        stroke={YELLOW}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.6, ease }}
      />
    </svg>
  )
}

export default function AboutStory() {
  const { aboutConfig } = useSiteStore()
  const [missing, setMissing] = useState(false)

  return (
    <section className="relative overflow-hidden bg-page py-12 sm:py-20 md:py-28" aria-labelledby="about-story-title">
      {/* phones/tablets: photo left, story right · desktop: story left, photo right */}
      <div className="container-x grid grid-cols-[0.9fr_1.1fr] items-center gap-3 sm:gap-8 lg:grid-cols-[1fr_1.05fr]">
        {/* ---------- copy ---------- */}
        <div className="relative z-10 flex min-w-0 flex-col items-start text-left">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease }}
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] sm:gap-4 sm:text-[15px]"
            style={{ color: RED }}
          >
            <span aria-hidden className="h-[3px] w-5 rounded-full bg-[#F2B705] sm:w-14 md:w-20 lg:h-px lg:bg-[#D10000]" />
            <Flame className="hidden h-7 w-7 fill-current lg:block" strokeWidth={1.5} aria-hidden />
            {aboutConfig.eyebrow}
            <span aria-hidden className="hidden h-[3px] w-5 sm:block rounded-full bg-[#F2B705] sm:w-14 md:w-20 lg:h-px lg:bg-[#D10000]" />
          </motion.p>

          <motion.h2
            id="about-story-title"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease }}
            className="mt-3 font-serif text-[22px] font-bold leading-[1.15] sm:mt-7 sm:text-[38px] md:text-[46px] lg:text-[clamp(48px,4.4vw,66px)]"
            style={{ color: INK }}
          >
            {/* mobile / tablet */}
            <span className="lg:hidden">
              {aboutConfig.headingMobileLine1}
              <br />
              {aboutConfig.headingMobileLine2}{' '}
              <span className="relative inline-block" style={{ color: RED }}>
                {aboutConfig.headingMobileAccent}
                <svg viewBox="0 0 60 60" aria-hidden className="absolute -right-6 -top-2 hidden h-6 w-6 sm:-right-10 sm:-top-3 sm:block sm:h-9 sm:w-9">
                  <g stroke={YELLOW} strokeWidth="5" strokeLinecap="round">
                    <path d="M14 34 L30 14" />
                    <path d="M20 46 L48 38" />
                  </g>
                </svg>
                <Swoosh />
              </span>
            </span>
            {/* desktop */}
            <span className="hidden lg:inline">
              {aboutConfig.headingDesktopLine1}
              <br />
              {aboutConfig.headingDesktopLine2}{' '}
              <span className="relative inline-block" style={{ color: RED }}>
                {aboutConfig.headingDesktopAccent}
                <Swoosh />
              </span>
            </span>
          </motion.h2>

          <span aria-hidden className="mt-8 hidden h-[3px] w-16 rounded-full bg-[#E0A21A] lg:block" />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.25, ease }}
            className="mt-4 max-w-[560px] text-[13px] leading-[1.6] text-ink/80 sm:mt-9 sm:text-[17px] sm:leading-[1.75] md:text-lg lg:mt-7"
          >
            <span className="lg:hidden">
              {aboutConfig.descriptionMobile}
            </span>
            <span className="hidden lg:inline">
              {aboutConfig.descriptionDesktop}
            </span>
          </motion.p>

          {(aboutConfig.isPageVisible !== false || (aboutConfig.buttonLink && aboutConfig.buttonLink !== '/about')) && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4, ease }}
              className="mt-4 sm:mt-10"
            >
              <Link
                to={aboutConfig.buttonLink || '/about'}
                className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-white sm:gap-3 sm:px-10 sm:py-4 sm:text-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_#FFC727,0_18px_30px_-12px_rgba(209,0,0,0.55)] active:translate-y-0.5 active:shadow-[0_2px_0_0_#FFC727] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D10000]/30"
                style={{ background: RED, boxShadow: '0 6px 0 0 #FFC727' }}
              >
                {aboutConfig.buttonText || 'Our Story'}
                <ArrowRight className="h-4 w-4 transition-transform sm:h-6 sm:w-6 duration-300 group-hover:translate-x-1.5" strokeWidth={2.4} aria-hidden />
              </Link>
            </motion.div>
          )}
        </div>

        {/* ---------- photo ---------- */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.9, ease }}
          className="relative order-first mx-auto w-full min-w-0 max-w-[680px] lg:order-none"
        >
          {/* soft cream blob behind the subject */}
          <svg viewBox="0 0 600 520" aria-hidden className="absolute inset-[4%_0_6%_6%] -z-0 h-[90%] w-[94%] text-[#FBEBD6]">
            <path
              fill="currentColor"
              d="M318 22c86-10 176 28 220 104 40 70 52 152 20 226-30 70-96 128-178 146-92 20-196 8-266-52C46 390 10 300 36 214 62 126 128 58 208 34c36-10 72-10 110-12Z"
            />
          </svg>

          {/* excitement marks near the face */}
          <motion.svg
            viewBox="0 0 60 60"
            aria-hidden
            className="absolute left-[30%] top-[6%] z-20 h-7 w-7 sm:h-12 sm:w-12 md:h-14 md:w-14"
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.7 }}
          >
            <g stroke={YELLOW} strokeWidth="5" strokeLinecap="round">
              <path d="M30 26 L40 6" />
              <path d="M24 36 L6 28" />
              <path d="M28 46 L10 52" />
            </g>
          </motion.svg>

          {missing ? (
            <div className="relative z-10 mx-auto aspect-[5/4] w-[90%] overflow-hidden rounded-[46%_54%_42%_58%/52%_44%_56%_48%] shadow-[0_30px_60px_-30px_rgba(80,20,0,0.5)]">
              <img src={FALLBACK} alt="Guests enjoying sekuwa together at Koila Sekuwa" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </div>
          ) : (
            <img
              src={aboutConfig.desktopImage || PHOTO}
              alt="A woman happily eating charcoal-grilled sekuwa with a plate of skewers, salad and achar"
              loading="lazy"
              decoding="async"
              onError={() => setMissing(true)}
              className="relative z-10 h-auto w-full select-none [mask-image:linear-gradient(to_bottom,#000_86%,transparent)]"
              draggable={false}
            />
          )}
        </motion.div>
      </div>
    </section>
  )
}

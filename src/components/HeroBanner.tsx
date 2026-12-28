import { MotionConfig, motion, type Transition } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, Utensils, UtensilsCrossed } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { heroButtonHref, type HeroBannerItem, type HeroFxPreset, type HeroRect, type HeroTextBand } from '../lib/defaultData'
import { ease } from './ui'

/* Brand palette for the hero */
const RED = '#E60000'
const DEEP_RED = '#B50000'
const GOLD = '#FFCC00'
const YELLOW = '#FFD600'

/**
 * One height for every slide on tablet/desktop: 38% of the width. That is the least the 2:1 artwork
 * slides need to show all their text and the Explore Menu button, so it is not capped by screen height.
 */
const HERO_H = 'md:h-[max(420px,38vw)]'
/** Phones: one fixed height for every slide, so the page below never jumps when slides change. */
const HERO_H_MOBILE = 'h-[clamp(500px,calc(100svh-150px),600px)]'

/** Feathered edges so revealed strips melt into the dark plate instead of showing hard rectangles. */
const FEATHER = {
  maskImage: 'linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(180deg,transparent,#000 10%,#000 90%,transparent)',
  WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(180deg,transparent,#000 10%,#000 90%,transparent)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
} as const

/* The site preloader covers the first ~2.3s of the very first visit — hold the entrance until it lifts. */
let firstMount = true

/* ------------------------------------------------------------------ */
/*  Smoke + ember canvas, positioned over the person/grill image.      */
/*  Emitters use image-relative coordinates (0–1), so they track the   */
/*  grill and skewer at any size.                                      */
/* ------------------------------------------------------------------ */
type Emitter = { x: number; y: number; spread: number; rate: number; size: number; alpha: number; drift: number }

const SMOKE_EMITTERS: Emitter[] = [
  // across the charcoal grill
  { x: 0.24, y: 0.83, spread: 0.07, rate: 0.9, size: 0.09, alpha: 0.2, drift: 0.12 },
  { x: 0.38, y: 0.82, spread: 0.07, rate: 1.1, size: 0.1, alpha: 0.22, drift: 0.18 },
  { x: 0.52, y: 0.84, spread: 0.06, rate: 0.9, size: 0.09, alpha: 0.18, drift: 0.24 },
  // thin wisp off the skewer he's eating
  { x: 0.5, y: 0.33, spread: 0.02, rate: 0.45, size: 0.04, alpha: 0.14, drift: 0.05 },
]

function makeSmokeSprite(seed: number) {
  const s = document.createElement('canvas')
  s.width = s.height = 128
  const c = s.getContext('2d')!
  let r = seed * 9301 + 49297
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  // overlapping soft lobes → irregular, wispy blob instead of a round "cloud"
  for (let i = 0; i < 9; i++) {
    const x = 64 + (rand() - 0.5) * 50
    const y = 64 + (rand() - 0.5) * 50
    const rad = 18 + rand() * 30
    const g = c.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, 'rgba(238,232,226,0.5)')
    g.addColorStop(0.5, 'rgba(225,218,212,0.18)')
    g.addColorStop(1, 'rgba(220,214,208,0)')
    c.fillStyle = g
    c.beginPath()
    c.arc(x, y, rad, 0, Math.PI * 2)
    c.fill()
  }
  return s
}

type EmberZone = { x0: number; x1: number; y0: number; y1: number; rate: number }

const CLASSIC_EMBERS: EmberZone = { x0: 0.2, x1: 0.62, y0: 0.86, y1: 0.92, rate: 5 }

function GrillFX({ emitters = SMOKE_EMITTERS, embers = CLASSIC_EMBERS }: { emitters?: Emitter[]; embers?: EmberZone | null }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4
    const density = lowPower ? 0.5 : 1
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2)
    const sprites = [1, 2, 3, 4].map(makeSmokeSprite)

    let w = 0
    let h = 0
    const resize = () => {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    type Puff = { x: number; y: number; vx: number; vy: number; size: number; grow: number; rot: number; vr: number; age: number; life: number; alpha: number; sprite: HTMLCanvasElement; curl: number }
    type Ember = { x: number; y: number; vx: number; vy: number; age: number; life: number; r: number }
    const puffs: Puff[] = []
    const sparks: Ember[] = []
    const acc = emitters.map(() => Math.random())
    let emberAcc = 0

    const spawnPuff = (e: Emitter) => {
      puffs.push({
        x: (e.x + (Math.random() - 0.5) * e.spread) * w,
        y: e.y * h,
        vx: (e.drift * 0.5 + (Math.random() - 0.5) * 0.15) * h * 0.06,
        vy: -(0.09 + Math.random() * 0.06) * h,
        size: e.size * h * (0.6 + Math.random() * 0.5),
        grow: 1.6 + Math.random() * 1.2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.5,
        age: 0,
        life: 4.5 + Math.random() * 3,
        alpha: e.alpha * (0.7 + Math.random() * 0.5),
        sprite: sprites[(Math.random() * sprites.length) | 0],
        curl: Math.random() * Math.PI * 2,
      })
    }
    const spawnEmber = (z: EmberZone) => {
      sparks.push({
        x: (z.x0 + Math.random() * (z.x1 - z.x0)) * w,
        y: (z.y0 + Math.random() * (z.y1 - z.y0)) * h,
        vx: (Math.random() - 0.3) * 0.03 * h,
        vy: -(0.08 + Math.random() * 0.1) * h,
        age: 0,
        life: 1.6 + Math.random() * 1.8,
        r: 0.7 + Math.random() * 1.3,
      })
    }

    // warm the scene so smoke is already present on first paint
    for (let i = 0; emitters.length && i < 40 * density; i++) {
      const e = emitters[i % emitters.length]
      spawnPuff(e)
      const p = puffs[puffs.length - 1]
      const t = Math.random() * p.life * 0.8
      p.age = t
      p.x += p.vx * t
      p.y += p.vy * t
    }

    let raf = 0
    let last = performance.now()
    let visible = true
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(canvas)

    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      ctx.clearRect(0, 0, w, h)

      emitters.forEach((e, i) => {
        acc[i] += e.rate * density * dt * 2.2
        while (acc[i] >= 1) {
          acc[i] -= 1
          spawnPuff(e)
        }
      })
      if (embers) {
        emberAcc += embers.rate * (lowPower ? 0.5 : 1) * dt
        while (emberAcc >= 1) {
          emberAcc -= 1
          spawnEmber(embers)
        }
      }

      // smoke
      ctx.globalCompositeOperation = 'source-over'
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i]
        p.age += dt
        const t = p.age / p.life
        if (t >= 1) {
          puffs.splice(i, 1)
          continue
        }
        p.curl += dt * 0.9
        p.x += (p.vx + Math.sin(p.curl) * h * 0.012) * dt
        p.y += p.vy * dt
        p.vy *= 1 - dt * 0.12 // slows as it cools
        p.rot += p.vr * dt
        const s = p.size * (1 + t * p.grow)
        const a = p.alpha * Math.min(1, t * 5) * (1 - t) * (1 - t)
        ctx.save()
        ctx.globalAlpha = a
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.drawImage(p.sprite, -s / 2, -s / 2, s, s * 1.15)
        ctx.restore()
      }

      // embers
      ctx.globalCompositeOperation = 'lighter'
      for (let i = sparks.length - 1; i >= 0; i--) {
        const m = sparks[i]
        m.age += dt
        const t = m.age / m.life
        if (t >= 1) {
          sparks.splice(i, 1)
          continue
        }
        m.x += (m.vx + Math.sin(m.age * 6) * h * 0.01) * dt
        m.y += m.vy * dt
        const a = (1 - t) * (0.6 + Math.random() * 0.4)
        ctx.globalAlpha = a
        ctx.fillStyle = t < 0.4 ? '#ffd27a' : '#ff7a1a'
        ctx.shadowColor = '#ff6a00'
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1

      if (visible) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}

/* ------------------------------------------------------------------ */
/*  Decorative pieces                                                  */
/* ------------------------------------------------------------------ */
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** Rough, dry-brush yellow stroke used under "कोइला छ नि!" */
function BrushStroke({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden className={className}>
      <defs>
        <filter id="hero-brush-rough" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed="7" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="18" />
        </filter>
      </defs>
      <g filter="url(#hero-brush-rough)" fill={YELLOW}>
        <path d="M18 70 C120 38 300 30 470 26 C590 23 700 20 790 14 L776 52 C700 62 640 64 600 70 L784 66 L770 120 C640 132 520 140 420 150 C300 162 170 176 30 184 L46 150 L12 152 L36 118 L6 112 Z" />
        {/* dry-brush streaks */}
        <path d="M60 188 C220 176 400 166 560 156 L556 164 C400 176 230 188 64 196 Z" opacity=".8" />
        <path d="M120 22 C260 12 420 8 610 6 L606 12 C430 16 270 22 124 30 Z" opacity=".75" />
        <path d="M700 132 C740 128 770 126 798 122 L796 130 C770 134 740 138 702 140 Z" opacity=".7" />
      </g>
    </svg>
  )
}

/** Organic yellow brush strokes framing the corners */
function CornerStrokes({ delay }: { delay: number }) {
  const draw = (d: number): Transition => ({ pathLength: { duration: 1.1, delay: delay + d, ease }, opacity: { duration: 0.2, delay: delay + d } })
  return (
    <>
      {/* top-left */}
      <motion.svg
        viewBox="0 0 400 220"
        aria-hidden
        className="pointer-events-none absolute -left-6 -top-4 w-[46vw] max-w-[520px] md:w-[30vw]"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.path d="M-10 120 C60 60 150 30 300 6" stroke={GOLD} strokeWidth="26" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={draw(0)} />
        <motion.path d="M-10 170 C40 120 110 86 190 62" stroke={YELLOW} strokeWidth="9" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.9 }} transition={draw(0.15)} />
      </motion.svg>

      {/* bottom-left */}
      <motion.svg
        viewBox="0 0 600 140"
        aria-hidden
        className="pointer-events-none absolute -bottom-3 -left-8 w-[70vw] max-w-[640px] md:w-[40vw]"
        animate={{ y: [0, 3, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.path d="M-10 132 C120 80 260 70 420 92 C480 100 540 112 610 120" stroke={GOLD} strokeWidth="30" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={draw(0.3)} />
        <motion.path d="M20 96 C110 60 200 46 300 48" stroke={YELLOW} strokeWidth="6" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={draw(0.45)} />
      </motion.svg>

      {/* bottom-right */}
      <motion.svg
        viewBox="0 0 400 260"
        aria-hidden
        className="pointer-events-none absolute -bottom-6 -right-6 hidden w-[26vw] max-w-[420px] md:block"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.path d="M420 30 C330 70 250 130 200 270" stroke={GOLD} strokeWidth="44" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={draw(0.5)} />
        <motion.path d="M420 0 C340 30 280 70 240 120" stroke={YELLOW} strokeWidth="8" strokeLinecap="round" fill="none" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={draw(0.65)} />
      </motion.svg>
    </>
  )
}

/** Little "excitement" spark lines next to the question mark */
function Sparks({ delay }: { delay: number }) {
  return (
    <motion.svg
      viewBox="0 0 60 60"
      aria-hidden
      className="absolute -right-10 -top-6 h-12 w-12 md:-right-14 md:-top-8 md:h-16 md:w-16"
      initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 14, delay }}
    >
      <g stroke={GOLD} strokeWidth="5" strokeLinecap="round">
        <path d="M14 30 L26 6" />
        <path d="M24 36 L52 22" />
        <path d="M24 48 L48 50" />
      </g>
    </motion.svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Classic slide — red background, live text, person + grill photo    */
/* ------------------------------------------------------------------ */
/* Food steam for the cut-out photo slides (image-relative coordinates). */
const STEAM_TALL: Emitter[] = [
  { x: 0.33, y: 0.8, spread: 0.06, rate: 0.6, size: 0.08, alpha: 0.16, drift: 0.06 },
  { x: 0.5, y: 0.8, spread: 0.06, rate: 0.6, size: 0.08, alpha: 0.15, drift: 0.1 },
  { x: 0.4, y: 0.27, spread: 0.015, rate: 0.3, size: 0.035, alpha: 0.1, drift: 0.03 },
]
const STEAM_WIDE: Emitter[] = [
  { x: 0.53, y: 0.7, spread: 0.05, rate: 0.6, size: 0.06, alpha: 0.15, drift: 0.05 },
  { x: 0.64, y: 0.8, spread: 0.05, rate: 0.5, size: 0.06, alpha: 0.13, drift: 0.08 },
  { x: 0.42, y: 0.8, spread: 0.05, rate: 0.5, size: 0.06, alpha: 0.13, drift: 0.04 },
]
/** Soft side edges so a cut-out photo never shows a hard vertical cut against the red. */
const SIDE_FADE = 'linear-gradient(90deg,transparent,#000 9%,#000 93%,transparent)'

function ClassicSlide({ banner, base, headingId }: { banner: HeroBannerItem; base: number; headingId?: string }) {
  // The original slide has the grill (coal glow, embers); other classic slides are cut-out photos.
  const grill = !banner.fxPreset || banner.fxPreset === 'grill'
  const [ratio, setRatio] = useState(1.5)
  const wide = !grill && ratio > 1.5
  const src = banner.desktopImage || '/images/hero-person-1536.webp'
  const hasSrcSet = !!banner.mobileImage && banner.mobileImage !== banner.desktopImage
  return (
    <div className={`relative isolate overflow-hidden ${HERO_H_MOBILE} ${HERO_H}`} style={{ backgroundColor: DEEP_RED }}>
      {/* ---------- background ---------- */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background: `radial-gradient(ellipse 70% 80% at 72% 42%, #ff1a0a 0%, ${RED} 32%, ${DEEP_RED} 72%, #7d0000 100%)`,
        }}
      />
      {/* warm light pool behind the person */}
      <div aria-hidden className="absolute -z-10 hidden h-[80%] w-[45%] rounded-full opacity-60 blur-3xl md:right-[10%] md:top-[5%] md:block" style={{ background: 'radial-gradient(circle, rgba(255,120,40,0.55), transparent 65%)' }} />
      {/* subtle drifting grain texture */}
      <div aria-hidden className="hero-grain pointer-events-none absolute -inset-[220px] -z-10 opacity-[0.22] mix-blend-overlay" style={{ backgroundImage: NOISE }} />
      {/* edge vignette */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_center,transparent_55%,rgba(60,0,0,0.45)_100%)]" />

      <CornerStrokes delay={base} />

      {/* ---------- content grid ---------- */}
      <div className="relative mx-auto flex h-full max-w-[1440px] flex-col md:flex-row">
        {/* left: copy (48%) */}
        <div className="relative z-20 flex flex-col items-center px-5 pb-4 pt-10 text-center md:w-[52%] md:items-start md:justify-center md:px-6 lg:w-[48%] lg:px-10 md:pb-6 md:pt-0 md:text-left lg:pl-16">
          <motion.p
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: base, ease }}
            className="flex flex-col items-center md:items-start"
          >
            <span className="font-sans text-sm font-semibold uppercase tracking-[0.42em] text-white/95 md:text-base lg:text-lg">{banner.subtitle || 'Welcome to'}</span>
            <span className="mt-1.5 flex items-center gap-3 lg:gap-4">
              <span aria-hidden className="h-[3px] w-8 rounded-full lg:w-14" style={{ background: GOLD }} />
              <span className="whitespace-nowrap font-sans text-[26px] font-extrabold leading-none tracking-tight text-white md:text-[26px] lg:text-[42px]">
                {banner.brandTitle || 'KOILA'} <span style={{ color: GOLD }}>{banner.brandAccent || 'SEKUWA'}</span>
              </span>
              <span aria-hidden className="h-[3px] w-8 rounded-full lg:w-14" style={{ background: GOLD }} />
            </span>
          </motion.p>

          <h1 id={headingId} lang="ne" className="mt-5 font-deva font-extrabold leading-[1.05] lg:mt-6">
            {/* line 1 — slide-up reveal (sparks live outside the mask so they aren't clipped) */}
            <span className="relative inline-block">
              <span className="block overflow-hidden pb-2">
                <motion.span
                  className="inline-block whitespace-nowrap text-[clamp(34px,10.5vw,44px)] text-white [text-shadow:0_4px_0_rgba(110,0,0,0.35)] sm:text-[54px] md:text-[42px] lg:text-[clamp(54px,5vw,84px)]"
                  initial={{ y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.85, delay: base + 0.25, ease }}
                >
                  {banner.mainHeading || 'सेकुवा खाने मुड छ?'}
                </motion.span>
              </span>
              <Sparks delay={base + 1.1} />
            </span>
            <br />

            {/* line 2 — brush wipes in, then the words spring on top */}
            <span className="relative mt-1 inline-block py-3 pl-6 pr-9 md:-ml-6 md:mt-2 lg:py-4 lg:pl-10 lg:pr-14">
              <motion.span
                aria-hidden
                className="absolute inset-0 -z-0 block -rotate-[3deg]"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ duration: 0.7, delay: base + 0.65, ease: [0.65, 0, 0.35, 1] }}
              >
                <BrushStroke className="h-full w-full" />
              </motion.span>
              <motion.span
                className="relative inline-block -rotate-[3deg] whitespace-nowrap text-[clamp(42px,13vw,54px)] sm:text-[66px] md:text-[50px] lg:text-[clamp(64px,6.2vw,106px)]"
                style={{ color: DEEP_RED }}
                initial={{ opacity: 0, scale: 0.6, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 240, damping: 13, delay: base + 1.0 }}
              >
                {banner.nepaliHeading || 'कोइला छ नि!'}
              </motion.span>
            </span>
          </h1>

          {/* hand-drawn underline swoosh */}
          <svg viewBox="0 0 400 30" aria-hidden className="mt-2 hidden w-[70%] max-w-[420px] md:block">
            <motion.path
              d="M6 22 C120 6 260 2 394 10"
              stroke="white"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 0.8, delay: base + 1.25, ease }}
            />
          </svg>

          {banner.tagline && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: base + 1.3, ease }}
              className="mt-3 hidden max-w-[34ch] text-sm font-semibold leading-snug text-white/90 sm:block md:mt-2 md:max-w-[34ch] lg:text-lg"
            >
              {banner.tagline}
            </motion.p>
          )}

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: base + 1.45, ease }} className="mt-5 lg:mt-7">
            <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.96, y: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}>
              <Link
                to={heroButtonHref(banner)}
                className="group inline-flex items-center gap-3 rounded-full px-8 py-4 text-lg font-bold shadow-[0_10px_30px_-10px_rgba(60,0,0,0.6)] transition-shadow duration-300 hover:shadow-[0_18px_40px_-12px_rgba(60,0,0,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 lg:px-9 lg:py-4 lg:text-xl"
                style={{ backgroundColor: YELLOW, color: DEEP_RED }}
              >
                <UtensilsCrossed className="h-5 w-5 lg:h-6 lg:w-6" strokeWidth={2.4} aria-hidden />
                {banner.buttonText || 'Explore Menu'}
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5 lg:h-6 lg:w-6" strokeWidth={2.4} aria-hidden />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* right: person + grill (52%) */}
        <motion.div
          className={`relative z-10 min-h-0 w-full flex-1 [container-type:size] md:absolute md:bottom-0 md:right-0 md:top-[3%] md:flex-none ${wide ? 'md:w-[54%] lg:w-[54%] lg:right-[1%]' : 'md:w-[56%] lg:w-[62%]'}`}
          initial={{ opacity: 0, x: 70 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, delay: base + 0.35, ease }}
        >
          {/* image box keeps the 3:2 photo ratio and sits bottom-right of the column */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0"
            style={{ aspectRatio: ratio, width: `min(100cqw, ${(ratio * 100).toFixed(2)}cqh)` }}
          >
            {!grill && (
              <div aria-hidden className="pointer-events-none absolute inset-x-[10%] bottom-[4%] top-[18%] rounded-full opacity-70 blur-3xl" style={{ background: 'radial-gradient(ellipse, rgba(255,150,60,0.5), transparent 70%)' }} />
            )}
            {/* charcoal glow under the grill */}
            {grill && <div aria-hidden className="coal-glow pointer-events-none absolute left-[2%] top-[80%] h-[26%] w-[66%] rounded-[50%] mix-blend-screen blur-2xl" style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(255,140,30,0.85), rgba(255,60,0,0.45) 45%, transparent 72%)' }} />}
            <img
              src={src}
              srcSet={
                hasSrcSet
                  ? `${banner.mobileImage} 900w, ${banner.desktopImage} 1536w`
                  : !banner.desktopImage
                    ? '/images/hero-person-900.webp 900w, /images/hero-person-1536.webp 1536w'
                    : undefined
              }
              sizes="(min-width: 768px) 62vw, 100vw"
              alt={grill ? 'A smiling man in a Nepali dhaka topi eating charcoal-grilled sekuwa beside a glowing koila grill' : `${banner.mainHeading} ${banner.nepaliHeading} — Koila Sekuwa`}
              decoding="async"
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                if (w && h) setRatio(w / h)
              }}
              className="relative h-full w-full select-none object-contain object-bottom"
              style={grill ? undefined : { maskImage: SIDE_FADE, WebkitMaskImage: SIDE_FADE }}
              draggable={false}
            />
            {grill ? (
              <>
                {/* flickering coal light on top of the grill */}
                <div aria-hidden className="coal-flicker pointer-events-none absolute left-[8%] top-[86%] h-[14%] w-[52%] rounded-[50%] mix-blend-screen blur-xl" style={{ background: 'radial-gradient(ellipse, rgba(255,120,20,0.55), transparent 70%)' }} />
                <GrillFX />
              </>
            ) : (
              banner.fxPreset === 'food-steam' && <GrillFX key={wide ? 'w' : 't'} emitters={wide ? STEAM_WIDE : STEAM_TALL} embers={null} />
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Artwork slide — a fully designed image, brought to life:           */
/*  blurred plate → photo half wipes in → each text strip animates in  */
/*  → the real Explore Menu button springs over the painted one.       */
/* ------------------------------------------------------------------ */
type FxPreset = { emitters: Emitter[]; embers: EmberZone | null; glows: { x: number; y: number; size: number; color: string; cls: string }[] }

const FX_PRESETS: Record<HeroFxPreset, FxPreset> = {
  'coal-smoke': {
    emitters: [
      // steam off the grilled fish on the plate
      { x: 0.6, y: 0.87, spread: 0.07, rate: 0.7, size: 0.07, alpha: 0.15, drift: 0.08 },
      { x: 0.73, y: 0.86, spread: 0.07, rate: 0.7, size: 0.07, alpha: 0.15, drift: 0.12 },
      // thin wisp off the piece she is biting
      { x: 0.665, y: 0.33, spread: 0.015, rate: 0.35, size: 0.035, alpha: 0.12, drift: 0.04 },
    ],
    embers: { x0: 0, x1: 0.2, y0: 0.9, y1: 1, rate: 7 },
    glows: [{ x: 6, y: 96, size: 30, color: 'rgba(255,110,20,0.7)', cls: 'coal-glow' }],
  },
  'lantern-steam': {
    emitters: [
      { x: 0.46, y: 0.74, spread: 0.05, rate: 0.7, size: 0.06, alpha: 0.15, drift: 0.05 },
      { x: 0.61, y: 0.79, spread: 0.06, rate: 0.6, size: 0.06, alpha: 0.13, drift: 0.08 },
      { x: 0.8, y: 0.8, spread: 0.06, rate: 0.5, size: 0.06, alpha: 0.12, drift: 0.1 },
    ],
    embers: null,
    glows: [
      { x: 36.8, y: 4, size: 7, color: 'rgba(255,190,90,0.75)', cls: 'lantern-pulse' },
      { x: 44.3, y: 10, size: 6, color: 'rgba(255,190,90,0.7)', cls: 'lantern-pulse [animation-delay:-1.1s]' },
      { x: 61.5, y: 6.5, size: 9, color: 'rgba(255,190,90,0.75)', cls: 'lantern-pulse [animation-delay:-2s]' },
      { x: 68.7, y: 18.5, size: 6, color: 'rgba(255,180,80,0.65)', cls: 'lantern-pulse [animation-delay:-0.6s]' },
      { x: 82, y: 26, size: 16, color: 'rgba(255,90,40,0.45)', cls: 'coal-glow' },
    ],
  },
  none: { emitters: [], embers: null, glows: [] },
  grill: { emitters: [], embers: null, glows: [] },
  'food-steam': { emitters: [], embers: null, glows: [] },
}

const BAND_STEP = 0.3

/** Seconds from slide start until its entrance animation has finished. */
function introSeconds(b: HeroBannerItem) {
  if (b.variant !== 'image') return 2
  const n = b.textBands?.length ?? 0
  return n ? 0.35 + n * BAND_STEP + 0.6 : 1.5
}

/** The artwork cropped by `cropTop`; fills its (positioned) parent. */
function Artwork({ src, cropTop, alt = '', priority = false }: { src: string; cropTop: number; alt?: string; priority?: boolean }) {
  const visible = 100 - cropTop
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className="pointer-events-none absolute left-0 max-w-none select-none"
      style={{ width: '100%', height: `${(100 * 100) / visible}%`, top: `${(-cropTop * 100) / visible}%` }}
    />
  )
}

function useIsMobile() {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

const bandMotion = (effect: HeroTextBand['effect'], delay: number) => {
  switch (effect) {
    case 'wipe':
      return {
        initial: { clipPath: 'inset(0% 100% 0% 0%)', x: -16 },
        animate: { clipPath: 'inset(0% 0% 0% 0%)', x: 0 },
        transition: { duration: 0.75, delay, ease: [0.65, 0, 0.35, 1] as const },
      }
    case 'pop':
      return {
        initial: { opacity: 0, scale: 0.72, rotate: -4 },
        animate: { opacity: 1, scale: 1, rotate: 0 },
        transition: { type: 'spring' as const, stiffness: 230, damping: 13, delay },
      }
    default:
      return {
        initial: { clipPath: 'inset(100% 0% 0% 0%)', y: '22%' },
        animate: { clipPath: 'inset(0% 0% 0% 0%)', y: '0%' },
        transition: { duration: 0.8, delay, ease },
      }
  }
}

/** A rectangle of the artwork, drawn in place (fills its positioned parent at that rectangle). */
function Crop({ r, src, cropTop }: { r: HeroRect; src: string; cropTop: number }) {
  return (
    <div className="absolute" style={{ width: `${10000 / r.w}%`, height: `${10000 / r.h}%`, left: `${(-r.x * 100) / r.w}%`, top: `${(-r.y * 100) / r.h}%` }}>
      <Artwork src={src} cropTop={cropTop} />
    </div>
  )
}

/** Background-coloured panel shaped by an SVG polygon with a slightly blurred (feathered) edge. */
function coverStyle(points: string, color: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><filter id='f'><feGaussianBlur stdDeviation='0.45'/></filter><polygon points='${points}' filter='url(#f)'/></svg>`
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  return { background: color, maskImage: url, WebkitMaskImage: url, maskSize: '100% 100%', WebkitMaskSize: '100% 100%', maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' } as const
}

const rectStyle = (r: HeroRect) => ({ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` })

function ImageSlide({ banner, base, still = false, headingId }: { banner: HeroBannerItem; base: number; still?: boolean; headingId?: string }) {
  const isMobile = useIsMobile()
  const [natural, setNatural] = useState({ w: 1672, h: 941 })
  const useMobileArt = isMobile && !!banner.mobileImage && banner.mobileImage !== banner.desktopImage
  const src = (useMobileArt ? banner.mobileImage : banner.desktopImage) || banner.mobileImage
  const cropTop = Math.min(Math.max(banner.cropTop ?? 0, 0), 60)
  // bands & button position were measured on the desktop artwork only
  const bands = useMobileArt ? [] : banner.textBands ?? []
  const btn = useMobileArt ? undefined : banner.buttonRect
  const shrink = useMobileArt ? undefined : banner.textShrink
  const shrinkStyle = shrink ? { transform: `scale(${shrink.scale})`, transformOrigin: `${shrink.originX}% ${shrink.originY}%` } : undefined
  const fx = FX_PRESETS[banner.fxPreset ?? 'none'] ?? FX_PRESETS.none
  const intro = introSeconds(banner)
  const hold = banner.holdSeconds ?? 5
  const unifyAt = base + (bands.length ? 0.35 + bands.length * BAND_STEP + 0.3 : 0)
  const label = [banner.mainHeading, banner.nepaliHeading].filter(Boolean).join(' — ')

  useEffect(() => {
    const img = new Image()
    img.onload = () => img.naturalWidth && setNatural({ w: img.naturalWidth, h: img.naturalHeight })
    img.src = src
  }, [src])

  const ratio = natural.w / ((natural.h * (100 - cropTop)) / 100)
  const focusY = Math.min(Math.max(banner.focusY ?? 0.5, 0), 1)

  const button = (
    <Link
      to={heroButtonHref(banner)}
      className="group relative flex h-full w-full items-center justify-center gap-[0.9cqw] overflow-hidden rounded-full font-sans text-[1.72cqw] font-bold text-[#141414] shadow-[0_0.5cqw_1.6cqw_-0.6cqw_rgba(0,0,0,0.55)] transition-shadow duration-300 hover:shadow-[0_1.2cqw_2.6cqw_-0.8cqw_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
      style={{ backgroundColor: '#FFC701' }}
    >
      <span aria-hidden className="hero-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
      <Utensils className="relative h-[2.2cqw] w-[2.2cqw]" strokeWidth={2.6} aria-hidden />
      <span className="relative whitespace-nowrap">{banner.buttonText || 'Explore Menu'}</span>
      <ArrowRight className="relative h-[2cqw] w-[2cqw] transition-transform duration-300 group-hover:translate-x-[0.5cqw]" strokeWidth={2.6} aria-hidden />
    </Link>
  )

  const split = isMobile && !useMobileArt ? banner.mobileSplit : undefined

  const content = (
    <>
        {/* slow Ken-Burns drift over the whole artwork */}
        <motion.div
          className="absolute inset-0"
          initial={still ? false : { scale: 1.04 }}
          animate={{ scale: 1 }}
          transition={{ duration: intro + hold + 1, ease: [0.22, 0.61, 0.36, 1] }}
        >
          {still ? (
            <>
              <Artwork src={src} cropTop={cropTop} />
              {shrink && (
                <>
                  <div aria-hidden className="absolute inset-0" style={coverStyle(shrink.cover, shrink.color)} />
                  <div className="absolute inset-0" style={shrinkStyle}>
                    <div aria-hidden className="absolute overflow-hidden" style={{ ...rectStyle(shrink.text), ...FEATHER }}>
                      <Crop r={shrink.text} src={src} cropTop={cropTop} />
                    </div>
                  </div>
                </>
              )}
            </>
          ) : bands.length ? (
            <>
              {/* 1. dimmed plate */}
              <div aria-hidden className="absolute inset-0 [filter:blur(3px)_brightness(.3)]">
                <Artwork src={src} cropTop={cropTop} />
              </div>
              {/* 2. the photo half wipes in from the right, with a soft leading edge */}
              <motion.div
                aria-hidden
                className="absolute inset-0"
                style={{
                  maskImage: 'linear-gradient(90deg, transparent calc(var(--p) * 1%), #000 calc(var(--p) * 1% + 8%))',
                  WebkitMaskImage: 'linear-gradient(90deg, transparent calc(var(--p) * 1%), #000 calc(var(--p) * 1% + 8%))',
                }}
                initial={{ '--p': 100 }}
                animate={{ '--p': (banner.photoFrom ?? 50) - 6 }}
                transition={{ duration: 1.1, delay: Math.max(0, base - 0.2), ease: [0.7, 0, 0.3, 1] }}
              >
                <Artwork src={src} cropTop={cropTop} />
              </motion.div>
              {/* 4. settle into the full, crisp artwork */}
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: unifyAt }}>
                <Artwork src={src} cropTop={cropTop} alt={label} priority />
              </motion.div>
              {shrink && (
                <>
                  {/* hide the full-size painted text… */}
                  <div aria-hidden className="absolute inset-0" style={coverStyle(shrink.cover, shrink.color)}>
                    <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: NOISE }} />
                  </div>
                </>
              )}
              {/* 3. text strips, one after another (drawn smaller when the slide shrinks its text) */}
              <div className="absolute inset-0" style={shrinkStyle}>
              {bands.map((b, i) => {
                const m = bandMotion(b.effect, base + 0.35 + i * BAND_STEP)
                return (
                  <motion.div
                    key={i}
                    aria-hidden
                    className="absolute overflow-hidden"
                    style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, ...FEATHER }}
                    initial={m.initial}
                    animate={m.animate}
                    transition={m.transition}
                  >
                    <Crop r={b} src={src} cropTop={cropTop} />
                  </motion.div>
                )
              })}
                {shrink && (
                  <motion.div aria-hidden className="absolute overflow-hidden" style={{ ...rectStyle(shrink.text), ...FEATHER }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: unifyAt }}>
                    <Crop r={shrink.text} src={src} cropTop={cropTop} />
                  </motion.div>
                )}
              </div>
            </>
          ) : (
            <motion.div
              className="absolute inset-0"
              initial={{ filter: 'blur(16px) brightness(0.45)' }}
              animate={{ filter: 'blur(0px) brightness(1)' }}
              transition={{ duration: 1.3, delay: base, ease }}
            >
              <Artwork src={src} cropTop={cropTop} alt={label} priority />
            </motion.div>
          )}

          {/* ambient effects: glowing coals / lanterns, smoke & embers */}
          {!still && (
            <motion.div className="pointer-events-none absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: base + 0.6 }}>
              {fx.glows.map((g, i) => (
                <span
                  key={i}
                  aria-hidden
                  className={`absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen blur-xl ${g.cls}`}
                  style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.size}%`, background: `radial-gradient(circle, ${g.color}, transparent 70%)` }}
                />
              ))}
              {(fx.emitters.length > 0 || fx.embers) && <GrillFX emitters={fx.emitters} embers={fx.embers} />}
            </motion.div>
          )}

          {/* the real, clickable Explore Menu button, sitting exactly on the painted one */}
          {split ? null : btn ? (
            <div className="pointer-events-none absolute inset-0 z-10" style={shrinkStyle}>
            <motion.div
              className="pointer-events-auto absolute"
              style={{ left: `${btn.x - 0.3}%`, top: `${btn.y - 0.5}%`, width: `${btn.w + 0.6}%`, height: `${btn.h + 1}%` }}
              initial={still ? false : { opacity: 0, scale: 0.6, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: base + intro - 0.55 }}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              {button}
            </motion.div>
            </div>
          ) : (
            <motion.div
              className="absolute bottom-[9%] left-[5%] z-10 h-[clamp(40px,8cqw,72px)] w-[clamp(170px,22cqw,360px)] [&_a]:text-[clamp(14px,1.7cqw,26px)] [&_svg]:h-[clamp(16px,2cqw,28px)] [&_svg]:w-[clamp(16px,2cqw,28px)]"
              initial={still ? false : { opacity: 0, scale: 0.6, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16, delay: base + intro - 0.4 }}
              whileHover={{ scale: 1.05, y: -3 }}
              whileTap={{ scale: 0.96 }}
            >
              {button}
            </motion.div>
          )}
        </motion.div>
    </>
  )

  /** A window onto region `rg` (% of the artwork), cover-fitted; the full animated stage moves behind it. */
  const windowStage = (rg: HeroRect, inert = false) => (
    <div
      className="absolute overflow-hidden [container-type:inline-size]"
      inert={inert || undefined}
      style={{
        ['--sw' as string]: `max(calc(100cqw * ${100 / rg.w}), calc(100cqh * ${100 / rg.h} * ${ratio}))`,
        ['--sh' as string]: `calc(var(--sw) / ${ratio})`,
        width: 'var(--sw)',
        height: 'var(--sh)',
        left: `calc((100cqw - var(--sw) * ${rg.w / 100}) / 2 - var(--sw) * ${rg.x / 100})`,
        top: `calc((100cqh - var(--sh) * ${rg.h / 100}) / 2 - var(--sh) * ${rg.y / 100})`,
      }}
    >
      {content}
    </div>
  )

  const heading = headingId && (
    <h1 id={headingId} className="sr-only">
      {label || 'Koila Sekuwa'}
    </h1>
  )

  if (split) {
    // phones: laid out like the classic slide — text block centred on top, a big Explore Menu button,
    // and the photo rising from the bottom, all blending into one background (no hard edges)
    const textRatio = (split.text.w / split.text.h) * ratio
    const soft = 'linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),linear-gradient(180deg,transparent,#000 9%,#000 91%,transparent)'
    const fadeTop = 'linear-gradient(180deg,transparent,#000 22%)'
    return (
      <div className={`relative isolate w-full overflow-hidden ${HERO_H_MOBILE}`} style={{ background: split.bg }}>
        {heading}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-25 mix-blend-overlay" style={{ backgroundImage: NOISE }} />

        {/* photo, fading up into the background */}
        <div
          className="absolute inset-x-0 bottom-0 h-[50%] overflow-hidden [container-type:size]"
          inert
          style={{ maskImage: fadeTop, WebkitMaskImage: fadeTop }}
        >
          {windowStage(split.photo, true)}
        </div>

        <div className="relative z-10 flex flex-col items-center px-5 pt-5">
          <div
            className="relative w-full overflow-hidden [container-type:size]"
            inert
            style={{ aspectRatio: String(textRatio), maskImage: soft, WebkitMaskImage: soft, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}
          >
            {windowStage(split.text, true)}
          </div>

          <motion.div
            className="mt-3"
            initial={still ? false : { opacity: 0, scale: 0.6, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: base + intro - 0.5 }}
            whileTap={{ scale: 0.96 }}
          >
            <Link
              to={heroButtonHref(banner)}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-8 py-4 text-lg font-bold text-[#141414] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70"
              style={{ backgroundColor: '#FFC701' }}
            >
              <span aria-hidden className="hero-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent" />
              <Utensils className="relative h-5 w-5" strokeWidth={2.4} aria-hidden />
              <span className="relative">{banner.buttonText || 'Explore Menu'}</span>
              <ArrowRight className="relative h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" strokeWidth={2.4} aria-hidden />
            </Link>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    // phones: full artwork at its natural ratio · md+: same height as the other slides, artwork covers the
    // full width and is cropped top/bottom around its text (focusY), never leaving empty bars
    <div
      className={`relative w-full overflow-hidden bg-[#111] [aspect-ratio:var(--hero-ar)] [container-type:size] md:[aspect-ratio:auto] ${HERO_H}`}
      style={{ ['--hero-ar' as string]: String(ratio) }}
    >
      {heading}
      <div
        className="absolute overflow-hidden [container-type:inline-size]"
        style={{
          ['--sw' as string]: `max(100cqw, calc(100cqh * ${ratio}))`,
          ['--sh' as string]: `calc(var(--sw) / ${ratio})`,
          width: 'var(--sw)',
          height: 'var(--sh)',
          // keep the text side (left) and the focus line in view when the artwork has to be cropped
          left: 'clamp(calc(100cqw - var(--sw)), calc(50cqw - 0.35 * var(--sw)), 0px)',
          top: `clamp(calc(100cqh - var(--sh)), calc(50cqh - ${focusY} * var(--sh)), 0px)`,
        }}
      >
        {content}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Hero slider                                                        */
/* ------------------------------------------------------------------ */
function Slide({ banner, base, still, headingId }: { banner: HeroBannerItem; base: number; still?: boolean; headingId?: string }) {
  return banner.variant === 'image' ? (
    <ImageSlide banner={banner} base={base} still={still} headingId={headingId} />
  ) : (
    <ClassicSlide banner={banner} base={still ? 0 : base} headingId={headingId} />
  )
}

const WIPE_EASE = [0.76, 0, 0.24, 1] as const
const WIPE_FROM = {
  next: 'polygon(115% 0%, 130% 0%, 130% 100%, 100% 100%)',
  prev: 'polygon(-30% 0%, -15% 0%, 0% 100%, -30% 100%)',
}
const WIPE_TO = {
  next: 'polygon(0% 0%, 130% 0%, 130% 100%, -15% 100%)',
  prev: 'polygon(-30% 0%, 115% 0%, 100% 100%, -30% 100%)',
}

export default function HeroBanner() {
  const { heroBanners } = useSiteStore()
  const slides = useMemo(() => {
    const active = heroBanners.filter((b) => b.isActive).sort((a, b) => a.displayOrder - b.displayOrder)
    return active.length ? active : heroBanners.slice(0, 1)
  }, [heroBanners])
  const count = slides.length

  const firstBase = useRef(firstMount ? 2.3 : 0.15).current
  useEffect(() => {
    firstMount = false
  }, [])

  // n = how many transitions so far (keys the entering slide so its animation replays)
  const [nav, setNav] = useState<{ index: number; prev: number | null; dir: 'next' | 'prev'; n: number }>({ index: 0, prev: null, dir: 'next', n: 0 })
  const [paused, setPaused] = useState(false)
  const [cycle, setCycle] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)

  const index = count ? nav.index % count : 0
  const current = slides[index]
  const prevSlide = nav.prev !== null ? slides[nav.prev % count] : null
  const base = nav.n === 0 ? firstBase : 0.35
  const total = current ? base + introSeconds(current) + (current.holdSeconds ?? 5) : 0

  const go = useCallback(
    (to: number, dir: 'next' | 'prev') => {
      setNav((s) => {
        const target = ((to % count) + count) % count
        if (target === s.index % count) return s
        return { index: target, prev: s.index % count, dir, n: s.n + 1 }
      })
    },
    [count],
  )

  // pause while the tab is hidden or the hero is scrolled away; restart the slide's clock on return
  useEffect(() => {
    let hidden = document.hidden
    let offscreen = false
    const update = () => {
      const p = hidden || offscreen
      setPaused((was) => {
        if (was && !p) setCycle((c) => c + 1)
        return p
      })
    }
    const onVis = () => {
      hidden = document.hidden
      update()
    }
    document.addEventListener('visibilitychange', onVis)
    const io = new IntersectionObserver(([e]) => {
      offscreen = !e.isIntersecting
      update()
    })
    if (sectionRef.current) io.observe(sectionRef.current)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      io.disconnect()
    }
  }, [])

  // autoplay: entrance animation + hold, then move on (loops)
  useEffect(() => {
    if (count < 2 || paused) return
    const t = window.setTimeout(() => go(index + 1, 'next'), total * 1000)
    return () => window.clearTimeout(t)
  }, [count, paused, index, total, go, nav.n, cycle])

  if (!current) return null

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-labelledby="hero-heading"
        aria-roledescription={count > 1 ? 'carousel' : undefined}
        className="relative bg-[#111] pt-[84px]"
      >
        <div className="relative overflow-hidden">
          {/* outgoing slide stays underneath while the new one wipes over it */}
          {prevSlide && (
            <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
              <motion.div className="h-full w-full origin-center" initial={{ scale: 1, filter: 'brightness(1)' }} animate={{ scale: 0.96, filter: 'brightness(0.45)' }} transition={{ duration: 0.95, ease: WIPE_EASE }}>
                <Slide banner={prevSlide} base={0} still />
              </motion.div>
            </div>
          )}

          <motion.div
            key={nav.n}
            className="relative z-10"
            initial={nav.n === 0 ? false : { clipPath: WIPE_FROM[nav.dir] }}
            animate={{ clipPath: WIPE_TO[nav.dir] }}
            transition={{ duration: 0.95, ease: WIPE_EASE }}
            onAnimationComplete={() => setNav((s) => (s.prev === null ? s : { ...s, prev: null }))}
            aria-roledescription={count > 1 ? 'slide' : undefined}
            aria-label={count > 1 ? `${index + 1} of ${count}` : undefined}
          >
            <Slide banner={current} base={base} headingId="hero-heading" />
          </motion.div>

          {/* golden brush swoosh riding the wipe edge */}
          {nav.n > 0 && (
            <motion.div
              key={`swoosh-${nav.n}`}
              aria-hidden
              className="pointer-events-none absolute inset-y-[-10%] z-20 w-[9%] -skew-x-[8deg]"
              style={{ background: `linear-gradient(90deg, transparent, ${YELLOW} 30%, ${GOLD} 70%, transparent)` }}
              initial={nav.dir === 'next' ? { left: '112%', opacity: 1 } : { left: '-22%', opacity: 1 }}
              animate={nav.dir === 'next' ? { left: '-22%', opacity: [1, 1, 0] } : { left: '112%', opacity: [1, 1, 0] }}
              transition={{ duration: 0.95, ease: WIPE_EASE }}
            />
          )}

          {/* controls */}
          {count > 1 && (
            <div className="absolute bottom-2 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-1.5 py-1 backdrop-blur-md md:bottom-5 md:left-auto md:right-6 md:translate-x-0 md:gap-2 md:px-2 md:py-1.5">
              <button
                type="button"
                onClick={() => go(index - 1, 'prev')}
                aria-label="Previous slide"
                className="grid h-9 w-9 place-items-center rounded-full text-white transition hover:bg-white hover:text-coal md:h-8 md:w-8"
              >
                <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
              </button>
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => go(i, i > index ? 'next' : 'prev')}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className={`relative h-1.5 rounded-full bg-white/35 transition-all duration-500 before:absolute before:-inset-x-1 before:-inset-y-4 before:content-[''] ${i === index ? 'w-10 md:w-14' : 'w-4 hover:bg-white/60'}`}
                >
                  {i === index && (
                    <motion.span
                      key={`${nav.n}-${cycle}`}
                      className="absolute inset-y-0 left-0 max-w-full rounded-full"
                      style={{ background: YELLOW }}
                      initial={{ width: '0%' }}
                      animate={{ width: paused ? undefined : '100%' }}
                      transition={{ duration: total, ease: 'linear' }}
                    />
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => go(index + 1, 'next')}
                aria-label="Next slide"
                className="grid h-9 w-9 place-items-center rounded-full text-white transition hover:bg-white hover:text-coal md:h-8 md:w-8"
              >
                <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
              </button>
            </div>
          )}
        </div>
      </section>
    </MotionConfig>
  )
}

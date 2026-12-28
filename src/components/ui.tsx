import { motion, useInView, useMotionValue, useSpring, animate, type Variants } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Flame, Leaf, Star } from 'lucide-react'
import type { MenuItem } from '../data/site'
import { useSiteStore } from '../lib/siteStore'

export const ease = [0.22, 1, 0.36, 1] as const

/* ---------- Reveal on scroll ---------- */
type RevealProps = {
  children: ReactNode
  delay?: number
  y?: number
  x?: number
  className?: string
  once?: boolean
}
export function Reveal({ children, delay = 0, y = 20, x = 0, className, once = true }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '-20px' }}
      transition={{ duration: 0.5, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
}

/* ---------- Split words heading ---------- */
export function SplitText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 6 }}
            whileInView={{ y: '0%', rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: delay + i * 0.07, ease }}
          >
            {w}
            {i < words.length - 1 && ' '}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

/* ---------- Section title ---------- */
export function SectionTitle({
  eyebrow,
  title,
  accent,
  text,
  center = false,
  light = false,
}: {
  eyebrow: string
  title: string
  accent?: string
  text?: string
  center?: boolean
  light?: boolean
}) {
  return (
    <div className={`${center ? 'mx-auto text-center' : ''} max-w-2xl`}>
      <Reveal>
        <p className={`mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] ${light ? 'text-gold' : 'text-brand'}`}>
          <Flame className="h-4 w-4" /> {eyebrow}
        </p>
      </Reveal>
      <h2 className={`font-serif text-4xl leading-[1.05] md:text-6xl ${light ? 'text-white' : 'text-coal'}`}>
        <SplitText text={title} />
        {accent && (
          <>
            {' '}
            <span className={`font-sans font-bold ${light ? 'text-gold' : 'text-brand'}`}>
              <SplitText text={accent} delay={0.2} />
            </span>
          </>
        )}
      </h2>
      <Reveal delay={0.2}>
        <span className={`mt-6 block h-[3px] w-14 rounded-full bg-gold ${center ? 'mx-auto' : ''}`} />
      </Reveal>
      {text && (
        <Reveal delay={0.25}>
          <p className={`mt-6 text-lg leading-relaxed ${light ? 'text-white/70' : 'text-ink/70'}`}>{text}</p>
        </Reveal>
      )}
    </div>
  )
}

/* ---------- Animated counter ---------- */
export function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 2.2, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, value])
  return (
    <span ref={ref}>
      {n.toLocaleString('en-IN')}
      {suffix}
    </span>
  )
}

/* ---------- Magnetic button wrapper ---------- */
export function Magnetic({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 15 })
  const sy = useSpring(y, { stiffness: 200, damping: 15 })
  return (
    <motion.div
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * 0.25)
        y.set((e.clientY - r.top - r.height / 2) * 0.35)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

/* ---------- Ember / spark particles canvas ---------- */
export function Embers({ density = 60, className = '' }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    let w = 0
    let h = 0
    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    type P = { x: number; y: number; r: number; vy: number; vx: number; life: number; max: number; hue: number }
    const make = (initial = false): P => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: Math.random() * 2.2 + 0.6,
      vy: -(Math.random() * 1.2 + 0.4),
      vx: (Math.random() - 0.5) * 0.6,
      life: 0,
      max: Math.random() * 260 + 160,
      hue: Math.random() * 35 + 10,
    })
    const ps: P[] = Array.from({ length: density }, () => make(true))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]
        p.life++
        p.x += p.vx + Math.sin(p.life * 0.03) * 0.35
        p.y += p.vy
        const a = Math.max(0, 1 - p.life / p.max)
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4)
        g.addColorStop(0, `hsla(${p.hue},100%,65%,${a})`)
        g.addColorStop(1, `hsla(${p.hue},100%,50%,0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
        if (p.life > p.max || p.y < -20) ps[i] = make()
      }
      if (!reduce) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density])
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}

/* ---------- Brand placeholder image (like mascot cards) ---------- */
export function FoodImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden bg-brand ${className}`}>
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_30%_20%,#ffd45a_0,transparent_45%),radial-gradient(circle_at_80%_90%,#ff7a00_0,transparent_40%)]" />
        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full border-[18px] border-white/10" />
        <img src="/logo.webp" alt={alt} className="relative w-[70%] drop-shadow-[0_6px_0_rgba(0,0,0,0.25)] brightness-0 invert" />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />
}

/* ---------- Veg/non-veg indicator ---------- */
export function VegMark({ veg }: { veg: boolean }) {
  return (
    <span
      title={veg ? 'Veg' : 'Non-veg'}
      className={`grid h-6 w-6 place-items-center rounded-md border-2 bg-white ${veg ? 'border-green-600' : 'border-brand'}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${veg ? 'bg-green-600' : 'bg-brand'}`} />
    </span>
  )
}

/* ---------- Menu card (Bajeko style, upgraded) ---------- */
export function MenuCard({ item, index = 0, showDesc = false }: { item: MenuItem; index?: number; showDesc?: boolean }) {
  const showPrices = useSiteStore().siteSettings.showPrices !== false
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5, delay: (index % 8) * 0.04, ease }}
      className="group relative flex flex-col"
    >
      <div className="relative aspect-[1/1] overflow-hidden rounded-2xl shadow-[0_10px_40px_-15px_rgba(0,0,0,0.25)]">
        <FoodImage src={item.image} alt={item.name} className="h-full w-full transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute right-2 top-2 flex items-center gap-1.5 sm:right-3 sm:top-3 sm:gap-2">
          {item.bestseller && (
            <span className="flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-coal shadow sm:px-2.5 sm:py-1 sm:text-[11px]">
              <Star className="h-3 w-3 fill-coal" /> Best
            </span>
          )}
          <VegMark veg={item.veg} />
        </div>
      </div>
      <div className={`relative z-10 mx-1.5 flex flex-1 flex-col justify-between rounded-2xl border border-black/5 bg-white shadow-[0_15px_40px_-20px_rgba(0,0,0,0.35)] transition-all duration-500 group-hover:-translate-y-2 group-hover:bg-brand ${showDesc ? '-mt-8 px-2.5 py-2.5 sm:-mt-16 sm:p-5' : '-mt-8 px-2.5 py-2.5 sm:-mt-11 sm:px-4 sm:py-3.5'}`}>
        <div className="flex items-start justify-between gap-2.5">
          <h3 className={`font-bold uppercase leading-snug tracking-wide text-coal transition-colors group-hover:text-white ${showDesc ? 'text-[12px] sm:text-[15px]' : 'text-[12px] sm:text-[13.5px]'}`}>
            {item.name}
          </h3>
          {item.spicy ? (
            <span className="flex shrink-0 gap-0.5 pt-0.5">
              {Array.from({ length: item.spicy }).map((_, i) => (
                <Flame key={i} className="h-3.5 w-3.5 fill-flame text-flame group-hover:fill-gold group-hover:text-gold" />
              ))}
            </span>
          ) : item.veg ? (
            <Leaf className="h-4 w-4 shrink-0 text-green-600 group-hover:text-white" />
          ) : null}
        </div>
        {showDesc && <p className="mt-2 hidden line-clamp-2 text-sm sm:block sm:[display:-webkit-box] text-ink/60 transition-colors group-hover:text-white/80">{item.desc}</p>}
        {showPrices && <p className={`${showDesc ? 'mt-1.5 text-sm sm:mt-3 sm:text-lg' : 'mt-1.5 text-sm sm:mt-2 sm:text-base'} font-extrabold text-coal transition-colors group-hover:text-gold`}>Rs {item.price.toFixed(2)}</p>}
      </div>
    </motion.article>
  )
}

/* ---------- Marquee ---------- */
export function Marquee({ items, className = '' }: { items: string[]; className?: string }) {
  const row = [...items, ...items]
  return (
    <div className={`relative flex overflow-hidden ${className}`}>
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap pr-10">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            <span>{t}</span>
            <Flame className="h-6 w-6 fill-current" />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- Inner page hero ---------- */
export function PageHero({ eyebrow, title, accent, image }: { eyebrow: string; title: string; accent?: string; image: string }) {
  return (
    <section className="grain relative flex min-h-[62vh] items-end overflow-hidden bg-coal pb-20 pt-40 text-white">
      <motion.img
        src={image}
        alt=""
        initial={{ scale: 1.25 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease }}
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-coal via-coal/60 to-coal/30" />
      <Embers density={35} />
      <div className="container-x relative">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] text-gold backdrop-blur"
        >
          <Flame className="h-4 w-4" /> {eyebrow}
        </motion.p>
        <h1 className="max-w-4xl font-serif text-4xl leading-[1.1] md:text-5xl lg:text-6xl">
          <SplitText text={title} delay={0.35} />
          {accent && (
            <>
              {' '}
              <span className="text-fire">
                <SplitText text={accent} delay={0.55} />
              </span>
            </>
          )}
        </h1>
      </div>
      <svg className="absolute -bottom-px left-0 w-full text-white" viewBox="0 0 1440 60" preserveAspectRatio="none" fill="currentColor">
        <path d="M0,40 C240,0 480,60 720,30 C960,0 1200,50 1440,20 L1440,60 L0,60 Z" />
      </svg>
    </section>
  )
}

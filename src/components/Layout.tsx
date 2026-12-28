import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { Phone } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import { BookingProvider } from './BookTable'
import { initLenis, scrollToTop } from '../lib/lenis'
import { useSiteStore } from '../lib/siteStore'
import { ease } from './ui'

function Preloader({ onDone, logoUrl }: { onDone: () => void; logoUrl: string }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2100)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-coal"
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.9, ease }}
    >
      <div className="absolute inset-0 [background:radial-gradient(circle_at_50%_60%,rgba(255,122,0,0.25),transparent_55%)]" />
      <motion.img
        src={logoUrl || '/logo.webp'}
        alt="Koila Sekuwa"
        initial={{ opacity: 0, scale: 0.7, filter: 'blur(10px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, ease }}
        className="relative w-64 md:w-80"
      />
      <div className="relative mt-10 h-1 w-56 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-gold via-flame to-brand"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
        />
      </div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="relative mt-5 text-xs font-bold uppercase tracking-[0.4em] text-white/50">
        Lighting the koila…
      </motion.p>
    </motion.div>
  )
}

export default function Layout() {
  const { siteSettings } = useSiteStore()
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const [loading, setLoading] = useState(true)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  useEffect(() => {
    initLenis()
  }, [])
  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : ''
  }, [loading])

  return (
    <BookingProvider>
      <AnimatePresence>{loading && <Preloader onDone={() => setLoading(false)} logoUrl={siteSettings.logoUrl} />}</AnimatePresence>
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-gold via-flame to-brand" />
      <Navbar />
      <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(true)}>
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.45, ease }}
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <Footer />
      {siteSettings.floatingCallEnabled && (
        <motion.a
          href={`tel:${(siteSettings.floatingCallNumber || siteSettings.phone).replace(/\s+/g, '')}`}
          aria-label="Call us"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2.6, type: 'spring' }}
          className="fixed bottom-5 left-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-xl shadow-brand/40"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-brand/40" />
          <Phone className="relative h-6 w-6" />
        </motion.a>
      )}
    </BookingProvider>
  )
}

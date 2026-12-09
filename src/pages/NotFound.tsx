import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { Embers } from '../components/ui'

export default function NotFound() {
  return (
    <section className="grain relative flex min-h-screen items-center justify-center overflow-hidden bg-coal text-center text-white">
      <Embers density={70} />
      <div className="relative px-6">
        <Flame className="mx-auto h-16 w-16 animate-flicker fill-flame text-gold" />
        <motion.h1 initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-round text-[9rem] font-bold leading-none text-fire md:text-[13rem]">
          404
        </motion.h1>
        <p className="font-serif text-3xl">This skewer fell off the grill.</p>
        <p className="mt-3 text-white/60">The page you’re looking for doesn’t exist.</p>
        <Link to="/" className="mt-8 inline-block rounded-full bg-brand px-8 py-4 font-bold transition hover:bg-brand-dark">Back to Home</Link>
      </div>
    </section>
  )
}

import { AnimatePresence, motion } from 'framer-motion'
import { createContext, useContext, useState, type FormEvent, type ReactNode } from 'react'
import { CalendarDays, CheckCircle2, Clock, MapPin, Users, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSiteStore } from '../lib/siteStore'
import { BRANCHES } from '../data/site'
import { ease } from './ui'

type Ctx = { open: () => void; branch: string; setBranch: (id: string) => void }
const BookCtx = createContext<Ctx>({ open: () => {}, branch: BRANCHES[0].id, setBranch: () => {} })
export const useBooking = () => useContext(BookCtx)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false)
  const [branch, setBranch] = useState(BRANCHES[0].id)
  return (
    <BookCtx.Provider value={{ open: () => setOpen(true), branch, setBranch }}>
      {children}
      <AnimatePresence>{isOpen && <BookModal onClose={() => setOpen(false)} defaultBranch={branch} />}</AnimatePresence>
    </BookCtx.Provider>
  )
}

function BookModal({ onClose, defaultBranch }: { onClose: () => void; defaultBranch: string }) {
  const { locations } = useSiteStore()
  const activeBranches = locations.filter((l) => l.is_active)
  const [done, setDone] = useState(false)
  const today = new Date().toISOString().slice(0, 10)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    try {
      await supabase.from('contact_messages').insert({
        type: 'reservation',
        name: String(fd.get('name') ?? ''),
        phone: String(fd.get('phone') ?? ''),
        message: `Table reservation at ${fd.get('outlet')} on ${fd.get('date')} at ${fd.get('time')}`,
        status: 'unread',
      })
    } catch {
      // non-fatal
    }
    setDone(true)
  }
  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-lenis-prevent
    >
      <div className="absolute inset-0 bg-coal/70 backdrop-blur-md" onClick={onClose} />
      <motion.div
        initial={{ y: 60, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.5, ease }}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-hidden overflow-y-auto rounded-[28px] bg-white shadow-2xl md:grid-cols-[0.9fr_1.1fr]"
      >
        <div className="relative hidden overflow-hidden bg-coal md:block">
          <img src="/images/interior-1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand/90 via-brand/30 to-transparent" />
          <div className="absolute bottom-0 p-8 text-white">
            <img src="/logo.webp" alt="Koila Sekuwa" className="mb-6 w-36" />
            <h3 className="font-serif text-4xl leading-tight">Your table by the fire awaits.</h3>
            <p className="mt-3 text-white/80">Reserve in seconds. We’ll confirm by call or SMS.</p>
          </div>
        </div>
        <div className="p-7 md:p-10">
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/5 transition hover:rotate-90 hover:bg-brand hover:text-white">
            <X className="h-5 w-5" />
          </button>
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full flex-col items-center justify-center py-16 text-center">
                <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
                  <CheckCircle2 className="h-20 w-20 text-green-600" />
                </motion.div>
                <h3 className="mt-6 font-serif text-3xl">Table Requested!</h3>
                <p className="mt-2 max-w-xs text-ink/60">Thank you. Our team will call you shortly to confirm your reservation.</p>
                <button onClick={onClose} className="mt-8 rounded-full bg-brand px-8 py-3 font-semibold text-white">Done</button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} className="space-y-4" exit={{ opacity: 0, x: -30 }}>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">Reservation</p>
                <h3 className="font-serif text-4xl">Book a Table</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="label"><MapPin className="mr-1 inline h-4 w-4" />Outlet</label>
                    <select name="outlet" className="input" defaultValue={defaultBranch}>
                      {(activeBranches.length ? activeBranches : BRANCHES).map((b) => (
                        <option key={b.id} value={b.id}>{b.name}{b.area ? `, ${b.area}` : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Full Name</label>
                    <input name="name" required className="input" placeholder="Your name" />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input name="phone" required type="tel" className="input" placeholder="98XXXXXXXX" />
                  </div>
                  <div>
                    <label className="label"><CalendarDays className="mr-1 inline h-4 w-4" />Date</label>
                    <input name="date" required type="date" min={today} defaultValue={today} className="input" />
                  </div>
                  <div>
                    <label className="label"><Clock className="mr-1 inline h-4 w-4" />Time</label>
                    <select name="time" className="input" defaultValue="19:00">
                      {['12:00', '13:00', '14:00', '17:00', '18:00', '19:00', '20:00', '21:00'].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label"><Users className="mr-1 inline h-4 w-4" />Guests</label>
                    <div className="flex flex-wrap gap-2">
                      {['2', '3', '4', '5', '6', '8', '10+'].map((g, i) => (
                        <label key={g} className="cursor-pointer">
                          <input type="radio" name="guests" defaultChecked={i === 0} className="peer sr-only" />
                          <span className="block rounded-xl border border-black/10 px-4 py-2.5 font-semibold transition peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Special request</label>
                    <textarea rows={2} className="input resize-none" placeholder="Birthday, window seat, high chair…" />
                  </div>
                </div>
                <button className="w-full rounded-xl bg-brand py-4 font-bold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark">Confirm Reservation</button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}

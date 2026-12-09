import { AnimatePresence, motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'

export type Field = {
  name: string
  label: string
  type?: 'text' | 'email' | 'tel' | 'number' | 'date' | 'select' | 'textarea'
  options?: string[]
  full?: boolean
  required?: boolean
  placeholder?: string
}

export default function EnquiryForm({ fields, submitLabel = 'Send Enquiry', success = 'Thank you! Our team will contact you within 24 hours.' }: { fields: Field[]; submitLabel?: string; success?: string }) {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const form = e.currentTarget
    const fd = new FormData(form)
    const entries = Object.fromEntries(fd.entries())
    try {
      await supabase.from('contact_messages').insert({
        type: 'enquiry',
        name: String(entries.name ?? ''),
        email: String(entries.email ?? ''),
        phone: String(entries.phone ?? ''),
        message: JSON.stringify(entries),
        meta: entries,
        status: 'unread',
      })
    } catch {
      // non-fatal
    } finally {
      setLoading(false)
      setSent(true)
      form.reset()
    }
  }
  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-14 text-center">
            <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
              <CheckCircle2 className="h-20 w-20 text-green-600" />
            </motion.span>
            <h3 className="mt-5 font-serif text-3xl">Enquiry received!</h3>
            <p className="mt-2 max-w-sm text-ink/60">{success}</p>
            <button onClick={() => setSent(false)} className="mt-6 font-semibold text-brand">Send another</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} exit={{ opacity: 0, y: -20 }} className="grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
                <label className="label" htmlFor={f.name}>
                  {f.label} {f.required !== false && <span className="text-brand">*</span>}
                </label>
                {f.type === 'select' ? (
                  <select id={f.name} name={f.name} className="input" required={f.required !== false} defaultValue="">
                    <option value="" disabled>Select…</option>
                    {f.options?.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea id={f.name} name={f.name} rows={4} className="input resize-none" required={f.required !== false} placeholder={f.placeholder} />
                ) : (
                  <input id={f.name} name={f.name} type={f.type ?? 'text'} className="input" required={f.required !== false} placeholder={f.placeholder} />
                )}
              </div>
            ))}
            <div className="sm:col-span-2">
              <button disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-4 text-lg font-bold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark disabled:opacity-70">
                {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="h-5 w-5 transition group-hover:translate-x-1 group-hover:-translate-y-1" />}
                {loading ? 'Sending…' : submitLabel}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

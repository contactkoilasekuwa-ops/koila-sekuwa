import { useRef, useState, type FormEvent } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flame,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Send,
  User,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSiteStore } from '../lib/siteStore'

export default function Contact() {
  const { siteSettings } = useSiteStore()
  const INFO_ROWS = [
    {
      icon: MapPin,
      title: 'Visit Us',
      lines: [siteSettings.address],
    },
    {
      icon: Phone,
      title: 'Call Us',
      lines: [siteSettings.phone],
      actions: true,
    },
    {
      icon: Mail,
      title: 'Email Us',
      lines: [siteSettings.email],
      href: `mailto:${siteSettings.email}`,
    },
    {
      icon: Clock,
      title: 'Opening Hours',
      lines: [siteSettings.hours],
    },
  ]

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const formRef = useRef<HTMLFormElement>(null)
  const waNumber = (siteSettings.formWhatsapp || '9779860119198').replace(/D/g, '')

  /** Opens WhatsApp chat with the form details pre-filled, and also saves a copy to the admin inbox. */
  const sendOnWhatsApp = () => {
    if (!formRef.current?.reportValidity() || !waNumber) return
    const text = [
      'Hello Koila Sekuwa!',
      '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      phone.trim() && `Phone: ${phone.trim()}`,
      '',
      message.trim(),
    ]
      .filter((l) => typeof l === 'string')
      .join(String.fromCharCode(10))
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    supabase
      .from('contact_messages')
      .insert({ type: 'contact', name: name.trim(), email: email.trim(), phone: phone.trim(), message: `[WhatsApp] ${message.trim()}`, status: 'unread' })
      .then(() => undefined, () => undefined)
    setSent(true)
    setName('')
    setEmail('')
    setPhone('')
    setMessage('')
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) return
    setSending(true)
    try {
      await supabase.from('contact_messages').insert({
        type: 'contact',
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        status: 'unread',
      })
    } catch {
      // ignore if DB not yet initialized
    } finally {
      setSending(false)
      setSent(true)
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
    }
  }

  return (
    <div className="bg-page pt-[84px]">
      {/* ---------- Hero Banner ---------- */}
      <section className="relative overflow-hidden bg-[#8F0000] text-white">
        {/* Full-bleed right-side sekuwa photo (no card) */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-[68%] sm:w-[60%] md:w-[56%]">
          <img
            src="/images/skewers-grill.jpg"
            alt="Charcoal-grilled sekuwa skewers at Koila Sekuwa"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-[#8F0000] via-[#8F0000]/75 via-30% to-transparent"
          />
        </div>

        <div className="container-x relative z-10 py-10 sm:py-12 md:py-16">
          <div className="max-w-[60%] sm:max-w-md">
            <h1 className="font-sans text-3xl font-extrabold tracking-tight sm:text-5xl">
              Contact <span className="text-[#FFD21F]">Us</span>
            </h1>
            <p className="mt-1.5 text-base font-medium text-white/95 sm:mt-2 sm:text-lg">We’d love to hear from you!</p>
            <span aria-hidden className="mt-2.5 block h-[3px] w-12 rounded-full bg-white/90 sm:mt-3" />
            <p className="mt-2.5 text-xs leading-relaxed text-white/85 sm:mt-3 sm:text-base">
              Have a question, feedback, or want to make a reservation? Get in touch with Koila Sekuwa.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Contact Info & Message Form ---------- */}
      <section className="py-12 md:py-16">
        <div className="container-x grid items-start gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
          {/* Left: Our Contact Information */}
          <div>
            <h2 className="font-sans text-2xl font-extrabold text-[#1E1412] sm:text-3xl">
              Our Contact <span className="text-[#C80000]">Information</span>
            </h2>
            <span aria-hidden className="mt-2 block h-[3px] w-14 rounded-full bg-[#C80000]" />

            <div className="mt-6 divide-y divide-black/[0.06] overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[0_14px_36px_-18px_rgba(0,0,0,0.2)]">
              {INFO_ROWS.map(({ icon: Icon, title, lines, actions, href }) => (
                <div key={title} className="flex items-center gap-4 px-5 py-4 sm:px-6 sm:py-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FDECEC] text-[#C80000]">
                    <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
                  </span>
                  <span aria-hidden className="h-9 w-[2px] shrink-0 rounded-full bg-[#C80000]/25" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-[#1E1412] sm:text-base">{title}</p>
                    {lines.map((line) =>
                      href ? (
                        <a
                          key={line}
                          href={href}
                          className="block truncate text-sm text-ink/75 transition hover:text-[#C80000]"
                        >
                          {line}
                        </a>
                      ) : (
                        <p key={line} className="text-sm text-ink/75">
                          {line}
                        </p>
                      ),
                    )}
                  </div>

                  {actions && (
                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`}
                        aria-label="Call Koila Sekuwa"
                        className="grid h-9 w-9 place-items-center rounded-full bg-[#C80000] text-white shadow-sm transition hover:scale-105 hover:bg-[#A30000]"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                      <a
                        href={`https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Chat on WhatsApp"
                        className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366] text-white shadow-sm transition hover:scale-105 hover:bg-[#1EB856]"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Send Us a Message */}
          <div className="relative overflow-hidden rounded-2xl bg-[#B80000] p-6 text-white shadow-[0_20px_50px_-20px_rgba(160,0,0,0.55)] sm:p-8">
            <Flame
              aria-hidden
              className="pointer-events-none absolute -right-4 -top-4 h-32 w-32 text-white/[0.08]"
              strokeWidth={1.5}
            />

            <div className="relative flex items-start gap-3">
              <Send className="mt-1 h-6 w-6 shrink-0 text-white" strokeWidth={2.2} aria-hidden />
              <div>
                <h2 className="font-sans text-2xl font-extrabold leading-tight sm:text-[26px]">Send Us a Message</h2>
                <p className="mt-1 text-xs text-white/85 sm:text-sm">
                  Fill out the form below and we’ll get back to you soon.
                </p>
              </div>
            </div>

            {sent ? (
              <div className="relative mt-6 flex flex-col items-center rounded-xl bg-white/15 px-5 py-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-[#FFD21F]" />
                <p className="mt-3 text-lg font-bold">Message Sent!</p>
                <p className="mt-1 text-sm text-white/85">Thank you for reaching out. We’ll get back to you shortly.</p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 rounded-full bg-white px-6 py-2 text-sm font-bold text-[#B80000] transition hover:bg-[#FFF5F5]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="relative mt-5 space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <label className="relative block">
                    <span className="sr-only">Your Name</span>
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-coal placeholder:text-ink/50 outline-none focus:ring-2 focus:ring-[#FFD21F]"
                    />
                  </label>

                  <label className="relative block">
                    <span className="sr-only">Your Email</span>
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your Email"
                      className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-coal placeholder:text-ink/50 outline-none focus:ring-2 focus:ring-[#FFD21F]"
                    />
                  </label>
                </div>

                <label className="relative block">
                  <span className="sr-only">Phone Number</span>
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-coal placeholder:text-ink/50 outline-none focus:ring-2 focus:ring-[#FFD21F]"
                  />
                </label>

                <label className="relative block">
                  <span className="sr-only">Your Message</span>
                  <MessageSquare className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink/50" />
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Your Message"
                    className="w-full resize-none rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-coal placeholder:text-ink/50 outline-none focus:ring-2 focus:ring-[#FFD21F]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={sending}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-base font-extrabold text-[#B80000] shadow-md transition hover:bg-[#FFF5F5] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 disabled:opacity-70"
                >
                  {sending ? 'Sending...' : 'Send Message'}
                  <Send className="h-4 w-4" aria-hidden />
                </button>
                {waNumber && (
                  <button
                    type="button"
                    onClick={sendOnWhatsApp}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#1EB856] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden />
                    Send on WhatsApp
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Find Us on Map ---------- */}
      <section className="pb-16 pt-2 md:pb-20">
        <div className="container-x">
          <h2 className="font-sans text-2xl font-extrabold text-[#1E1412] sm:text-3xl">
            Find Us on <span className="text-[#C80000]">Map</span>
          </h2>
          <span aria-hidden className="mt-2 block h-[3px] w-14 rounded-full bg-[#C80000]" />

          <div className="relative mt-6 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_16px_40px_-20px_rgba(0,0,0,0.25)]">
            <iframe
              title="Koila Sekuwa Map"
              src={siteSettings.mapEmbed}
              className="h-[230px] w-full border-0 sm:h-[320px]"
              loading="lazy"
            />
            <a
              href={siteSettings.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-[#C80000] px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#A30000] sm:absolute sm:bottom-4 sm:right-4 sm:inline-flex"
            >
              <MapPin className="h-4 w-4" aria-hidden />
              View on Google Maps
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>

          <a
            href={siteSettings.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#C80000] bg-white py-3 text-sm font-bold text-[#C80000] shadow-sm transition hover:bg-[#FDF0EE] sm:hidden"
          >
            <MapPin className="h-4 w-4" aria-hidden />
            View on Google Maps
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </section>
    </div>
  )
}

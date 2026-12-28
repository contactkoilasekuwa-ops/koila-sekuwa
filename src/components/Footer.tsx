import { motion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Clock, Mail, MapPin, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSiteStore } from '../lib/siteStore'
import { Marquee } from './ui'
import { scrollToTop } from '../lib/lenis'
import type { ReactNode } from 'react'

const Icon = {
  facebook: <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7H16l.6-4h-3.1V8.9c0-.6.3-.9.5-.9z" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.3" />
    </>
  ),
  tiktok: <path d="M16.5 3c.3 2.3 1.8 3.9 4 4.1v3.3c-1.5 0-2.8-.4-4-1.2v6.3c0 3.5-2.7 5.9-6 5.9a5.8 5.8 0 01-1-11.6v3.4a2.5 2.5 0 102 2.4V3h5z" />,
  youtube: <path d="M22 8.2c-.2-1.6-1-2.7-2.7-2.9C16.6 5 12 5 12 5s-4.6 0-7.3.3C3 5.5 2.2 6.6 2 8.2 1.8 9.6 1.8 12 1.8 12s0 2.4.2 3.8c.2 1.6 1 2.7 2.7 2.9 2.7.3 7.3.3 7.3.3s4.6 0 7.3-.3c1.7-.2 2.5-1.3 2.7-2.9.2-1.4.2-3.8.2-3.8s0-2.4-.2-3.8zM10 15V9l5.2 3L10 15z" />,
} satisfies Record<string, ReactNode>

export function SocialIcons({ className = '' }: { className?: string }) {
  const { siteSettings } = useSiteStore()
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {(Object.keys(Icon) as (keyof typeof Icon)[])
        .filter((k) => Boolean(siteSettings.socials[k]?.trim()))
        .map((k) => (
        <motion.a
          key={k}
          href={siteSettings.socials[k]}
          target="_blank"
          rel="noreferrer"
          aria-label={k}
          whileHover={{ y: -3, rotate: -6 }}
          className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white transition-colors hover:bg-gold hover:text-coal"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            {Icon[k]}
          </svg>
        </motion.a>
      ))}
    </div>
  )
}

function StoreBadge({ store }: { store: 'google' | 'apple' }) {
  return (
    <span
      aria-label={`${store === 'google' ? 'Google Play' : 'App Store'} — coming soon`}
      className="relative flex cursor-default items-center gap-2.5 rounded-xl border border-white/25 bg-black px-3.5 py-2 text-white"
    >
      <span className="absolute -right-2 -top-2 rounded-full bg-gold px-1.5 py-0.5 text-[9px] font-extrabold uppercase leading-none tracking-wide text-coal shadow">Soon</span>
      {store === 'google' ? (
        <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0">
          <path fill="#34A853" d="M3.6 2.3 13.4 12l-9.8 9.7c-.4-.2-.6-.7-.6-1.2V3.5c0-.5.2-1 .6-1.2z" />
          <path fill="#FBBC04" d="m17 8.4-3.6 3.6L17 15.6l4-2.3c1-.6 1-2 0-2.6l-4-2.3z" />
          <path fill="#4285F4" d="M3.6 2.3 13.4 12 17 8.4 5.1 1.8c-.6-.3-1.1-.1-1.5.5z" />
          <path fill="#EA4335" d="M3.6 21.7c.4.6.9.8 1.5.5L17 15.6 13.4 12l-9.8 9.7z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" fill="currentColor">
          <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z" />
        </svg>
      )}
      <span className="leading-tight">
        <span className="block text-[9px] uppercase tracking-wide text-white/70">{store === 'google' ? 'Get it on' : 'Download on the'}</span>
        <span className="block whitespace-nowrap text-sm font-semibold">{store === 'google' ? 'Google Play' : 'App Store'}</span>
      </span>
    </span>
  )
}

export default function Footer() {
  const { siteSettings, articles, aboutConfig } = useSiteStore()
  const showAbout = aboutConfig.isPageVisible !== false
  const publishedArticles = articles.filter((p) => p.status === 'published').slice(0, 4)
  const [subEmail, setSubEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault()
    if (!subEmail.trim()) return
    try {
      await supabase.from('contact_messages').insert({
        type: 'newsletter',
        email: subEmail.trim(),
        message: 'Newsletter subscription',
        status: 'unread',
      })
    } catch {
      // non-fatal
    }
    setSubscribed(true)
    setSubEmail('')
  }

  const appAndSocial = (
    <>
      <h4 className="mt-0 text-base sm:mt-6 font-bold text-white">
        Koila App on Mobile <span className="text-gold">— Coming Soon!</span>
      </h4>
      <p className="mt-1 text-xs text-white/60">Order your favourite sekuwa from your phone, very soon.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <StoreBadge store="google" />
        <StoreBadge store="apple" />
      </div>

      <div className="mt-6 flex items-center gap-3">
        <span className="whitespace-nowrap text-base font-bold text-white">Follow us:</span>
        <SocialIcons />
      </div>
    </>
  )

  return (
    <footer className="relative overflow-hidden bg-maroon text-white">
      {/* compact top marquee */}
      <div className="border-y border-white/10 bg-maroon-dark py-2.5 font-round text-sm font-bold uppercase tracking-wider text-gold sm:text-base">
        <Marquee items={['Koila Sekuwa', 'Charcoal Grilled', 'Since Generations', 'Smoky · Spicy · Soulful', 'Jhaneko Special']} />
      </div>

      {/* newsletter white box */}
      <div className="container-x relative pt-12">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-white p-7 text-coal shadow-xl md:flex-row md:items-center md:p-9">
          <div>
            <h3 className="font-serif text-2xl font-bold text-coal md:text-3xl">{siteSettings.newsletterHeading}</h3>
            <p className="mt-1.5 text-sm text-ink/70 md:text-base">{siteSettings.newsletterSubheading}</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2 rounded-full border border-black/10 bg-[#FFF8EC] p-1.5">
            <input
              type="email"
              required
              value={subEmail}
              onChange={(e) => setSubEmail(e.target.value)}
              placeholder={subscribed ? 'Subscribed! Thank you' : 'Your email address'}
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-coal outline-none sm:text-base"
            />
            <button className="flex shrink-0 items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark sm:text-base">
              <Send className="h-4 w-4" /> {subscribed ? 'Joined' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      {/* aligned 4-column footer (phones: links + contact side by side) */}
      <div className={`container-x relative grid grid-cols-2 items-start gap-x-5 gap-y-9 py-12 sm:gap-10 sm:py-14 ${publishedArticles.length > 0 ? 'lg:grid-cols-[1.15fr_0.75fr_1.1fr_1.25fr]' : 'lg:grid-cols-[1.2fr_0.9fr_1.2fr]'}`}>
        <div className="col-span-2 sm:col-span-1">
          <div className="inline-block rounded-2xl bg-white px-4 py-3 shadow-lg">
            <img src={siteSettings.logoUrl || '/logo.webp'} alt={siteSettings.siteName} className="w-32" />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/75">
            {siteSettings.footerDescription}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm text-white/80">
            <Clock className="h-4 w-4 shrink-0 text-gold" />
            <span>{siteSettings.hours}</span>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold tracking-wide text-white">Useful Links</h4>
          <ul className="mt-4 space-y-1 text-sm text-white/80 md:mt-5 md:space-y-2.5">
            {[
              ['About Koila', '/about'],
              ['Our Menu', '/menu'],
              ['Location', '/outlets'],
              ['Catering', '/catering'],
              ['Gallery', '/gallery'],
              ['Contact Us', '/contact'],
            ]
              .filter(([, to]) => showAbout || to !== '/about')
              .map(([l, to]) => (
              <li key={to}>
                <Link to={to} className="group inline-flex min-h-9 items-center gap-2 transition hover:text-gold md:min-h-0">
                  <span className="h-px w-0 bg-gold transition-all duration-300 group-hover:w-3" />
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {publishedArticles.length > 0 && (
          <div className="order-4 col-span-2 sm:order-none sm:col-span-1">
            <h4 className="text-lg font-bold tracking-wide text-white">More Info</h4>
            <ul className="mt-4 space-y-1 text-sm leading-snug text-white/80 md:mt-5 md:space-y-3">
              {publishedArticles.map((p) => (
                <li key={p.slug}>
                  <Link to={`/blog/${p.slug}`} className="block py-1.5 transition hover:text-gold md:py-0">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="min-w-0">
          <h4 className="text-lg font-bold tracking-wide text-white">Contact Us</h4>
          <ul className="mt-4 space-y-3 text-sm text-white/85 sm:mt-5 sm:space-y-2.5">
            {siteSettings.tollFree?.trim() && (
              <li className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5">
                <span className="shrink-0 text-xs font-semibold sm:w-16 sm:text-sm text-white">Toll free:</span>
                <a href={`tel:${siteSettings.tollFree}`} className="font-semibold text-gold hover:underline">
                  {siteSettings.tollFree}
                </a>
              </li>
            )}
            <li className="flex flex-col sm:flex-row sm:items-center sm:gap-2.5">
              <span className="shrink-0 text-xs font-semibold sm:w-16 sm:text-sm text-white">Phone:</span>
              <a href={`tel:${siteSettings.phone}`} className="font-semibold text-gold hover:underline">
                {siteSettings.phone}
              </a>
            </li>
            <li className="flex items-start gap-2 sm:items-center sm:gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold sm:mt-0" />
              <a href={`mailto:${siteSettings.email}`} className="min-w-0 break-all hover:text-gold sm:truncate sm:break-normal">
                {siteSettings.email}
              </a>
            </li>
            <li className="flex items-start gap-2 sm:items-center sm:gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold sm:mt-0" />
              <span>{siteSettings.address}</span>
            </li>
          </ul>

          <div className="hidden sm:block">{appAndSocial}</div>
        </div>

        <div className="order-5 col-span-2 sm:hidden">{appAndSocial}</div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/60 md:flex-row md:pr-16 md:text-sm">
          <p>{siteSettings.copyrightText}</p>
          <div className="flex items-center gap-2 text-white">
            <span className="text-xs text-white/70 md:text-sm">Developed by</span>
            <a
              href="https://www.pranamsoftware.com.np/"
              target="_blank"
              rel="noreferrer"
              aria-label="Pranam Software"
              className="inline-flex flex-col items-center leading-none text-white transition-opacity hover:opacity-85"
            >
              <span className="text-sm font-bold tracking-tight">
                PranamSoftware
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] font-medium tracking-wide text-white/80">
                <span className="h-px w-2.5 bg-white/70" />
                <span>Making life Easier With Technology</span>
                <span className="h-px w-2.5 bg-white/70" />
              </span>
            </a>
          </div>
        </div>
      </div>

      <motion.button
        onClick={() => scrollToTop()}
        whileHover={{ y: -3 }}
        aria-label="Go to top"
        className="absolute bottom-4 right-5 grid h-11 w-11 place-items-center rounded-full bg-white text-coal shadow-xl"
      >
        <ArrowUp className="h-5 w-5" />
      </motion.button>
    </footer>
  )
}

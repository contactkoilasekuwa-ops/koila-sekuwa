import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Check,
  Menu as MenuIcon,
  Palette,
  Phone,
  Search,
  X,
} from 'lucide-react'
import { AboutIcon, BlogIcon, ContactIcon, HomeIcon, LocationIcon, MenuBookIcon, SearchFoodIcon } from './NavIcons'
import { NAV_THEMES, PAGE_BGS, applyPageBg, loadNavTheme, loadPageBg, saveNavTheme, type NavTheme, type PageBg } from './navThemes'
import { useSiteStore } from '../lib/siteStore'
import { FoodImage, ease } from './ui'

/* Links shown in the mobile drawer */
const MOBILE_LINKS = [
  { label: 'Home', to: '/', Icon: HomeIcon },
  { label: 'Menu', to: '/menu', Icon: MenuBookIcon },
  { label: 'Location', to: '/outlets', Icon: LocationIcon },
  { label: 'About Us', to: '/about', Icon: AboutIcon },
  { label: 'Blog', to: '/blog', Icon: BlogIcon },
  { label: 'Contact', to: '/contact', Icon: ContactIcon },
]

const QUICK_TERMS = ['Sekuwa', 'Momo', 'Jhaneko', 'Soup', 'Paneer']

/* ---------- Search trigger (looks like an input field) ---------- */
function SearchButton({ onOpen, t }: { onOpen: () => void; t: NavTheme }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search menu"
      aria-haspopup="dialog"
      aria-keyshortcuts="/"
      className={`group flex h-11 w-11 items-center justify-center gap-2.5 rounded-full border ${t.search} text-[15px] text-coal/55 shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)] transition-all duration-[250ms] ease-out hover:border-gold hover:bg-white hover:shadow-[0_6px_20px_-8px_rgba(255,214,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-maroon md:w-[220px] md:justify-start md:px-4 2xl:w-[260px]`}
    >
      <SearchFoodIcon className={`h-6 w-6 shrink-0 ${t.searchIcon} transition-transform duration-[250ms] group-hover:scale-110`} />
      <span className="hidden md:inline">Search Menu...</span>
      <kbd className="ml-auto hidden rounded-md border border-black/10 bg-white px-1.5 text-xs font-semibold text-coal/45 opacity-0 transition-opacity duration-[250ms] group-hover:opacity-100 md:inline-block">/</kbd>
    </button>
  )
}

/* ---------- Nav colour switcher ---------- */
function ThemeSwitcher({ t, onChange }: { t: NavTheme; onChange: (t: NavTheme) => void }) {
  const [open, setOpen] = useState(false)
  const [bg, setBg] = useState<PageBg>(loadPageBg)
  const pickBg = (b: PageBg) => {
    setBg(b)
    applyPageBg(b, true)
  }
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [open])
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Change navbar colour"
        aria-haspopup="menu"
        aria-expanded={open}
        className={`grid h-11 w-11 place-items-center rounded-full transition ${t.switcher}`}
      >
        <Palette className="h-5 w-5" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease }}
            className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-black/5 bg-white p-2 shadow-2xl"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-ink/40">Navbar colour</p>
            {NAV_THEMES.map((th) => (
              <button
                key={th.id}
                role="menuitemradio"
                aria-checked={th.id === t.id}
                onClick={() => {
                  onChange(th)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-coal transition hover:bg-cream ${th.id === t.id ? 'bg-cream' : ''}`}
              >
                <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10" style={{ background: th.swatch[0] }}>
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-tl-full" style={{ background: th.swatch[1] }} />
                </span>
                <span className="flex-1">{th.label}</span>
                {th.id === t.id && <Check className="h-4 w-4 text-[#D10000]" />}
              </button>
            ))}

            <div className="mx-2 my-2 h-px bg-black/5" />
            <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-ink/40">Page background</p>
            <div className="grid grid-cols-6 gap-1.5 px-3 pb-2" role="radiogroup" aria-label="Page background">
              {PAGE_BGS.map((b) => (
                <button
                  key={b.id}
                  role="radio"
                  aria-checked={b.id === bg.id}
                  aria-label={b.label}
                  title={b.label}
                  onClick={() => pickBg(b)}
                  className={`grid h-7 w-7 place-items-center rounded-full ring-1 ring-black/15 transition hover:scale-110 ${b.id === bg.id ? 'ring-2 ring-[#D10000] ring-offset-2' : ''}`}
                  style={{ background: b.color }}
                >
                  {b.id === bg.id && <Check className="h-3.5 w-3.5 text-[#D10000]" />}
                </button>
              ))}
            </div>
            <p className="px-3 pb-1 text-xs text-ink/50">{bg.label}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Search overlay ---------- */
function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const { menuItems, categories } = useSiteStore()
  const CATEGORY_NAME: Record<string, string> = Object.fromEntries(categories.map((c) => [c.id, c.name]))
  const term = q.trim().toLowerCase()
  const available = menuItems.filter((m) => m.is_available)
  const results = (
    term
      ? available.filter(
          (m) =>
            m.name.toLowerCase().includes(term) ||
            (CATEGORY_NAME[m.category] ?? '').toLowerCase().includes(term) ||
            m.description.toLowerCase().includes(term),
        )
      : available.filter((m) => m.bestseller)
  )
    .slice(0, 6)
    .map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category,
      price: m.discount_price ?? m.price,
      veg: m.veg,
      bestseller: m.bestseller,
      spicy: m.spice_level,
      image: m.image,
      desc: m.description,
    }))
  useEffect(() => setActive(0), [term])

  const go = (t: string) => {
    onClose()
    nav(t ? `/menu?q=${encodeURIComponent(t)}` : '/menu')
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + results.length) % results.length)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[75] flex justify-center bg-coal/55 p-3 pt-20 backdrop-blur-sm sm:p-4 sm:pt-24"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      data-lenis-prevent
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Search the menu"
        initial={{ y: -24, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: -16, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.25, ease }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-fit max-h-[calc(100vh-6rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-ember/10 bg-white shadow-[0_30px_80px_-20px_rgba(20,17,16,0.5)]"
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            const pick = results[active]
            if (pick) go(pick.name)
            else if (q.trim()) go(q.trim())
          }}
          className="flex items-center gap-3 border-b border-black/5 bg-cream/60 px-4 py-3 sm:px-6 sm:py-4"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ember/10">
            <Search className="h-5 w-5 text-ember" strokeWidth={2} aria-hidden />
          </span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search sekuwa, momo, soup…"
            aria-label="Search dishes"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls="nav-search-results"
            aria-activedescendant={results[active] ? `nav-search-${results[active].id}` : undefined}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink/40 sm:text-lg"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-black/5 transition-colors duration-[250ms] hover:bg-ember hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember/60"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {!term && (
          <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-6">
            {QUICK_TERMS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setQ(t)}
                className="rounded-full border border-ember/20 bg-cream px-3 py-1 text-sm font-medium text-coal transition-colors duration-[250ms] hover:border-ember hover:bg-ember hover:text-white"
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="overflow-y-auto p-2 sm:p-3">
          <p className="px-3 pb-2 pt-2 text-xs font-bold uppercase tracking-[0.2em] text-ink/40" aria-live="polite">
            {term ? `${results.length} ${results.length === 1 ? 'dish' : 'dishes'} found` : 'Popular dishes'}
          </p>
          <ul id="nav-search-results" role="listbox" aria-label="Suggestions">
            {results.map((m, i) => (
              <motion.li
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.03 }}
                id={`nav-search-${m.id}`}
                role="option"
                aria-selected={i === active}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(m.name)}
                  className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors duration-[250ms] sm:gap-4 sm:p-3 ${i === active ? 'bg-cream ring-1 ring-ember/20' : 'hover:bg-cream'}`}
                >
                  <FoodImage src={m.image} alt={m.name} className="h-12 w-12 shrink-0 rounded-xl sm:h-14 sm:w-14" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.veg ? 'bg-green-600' : 'bg-brand'}`} title={m.veg ? 'Veg' : 'Non-veg'} />
                      <span className={`truncate font-semibold transition-colors duration-[250ms] ${i === active ? 'text-ember' : 'text-coal'}`}>{m.name}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-ink/50 sm:text-sm">
                      {CATEGORY_NAME[m.category]}
                      {m.bestseller ? ' · Bestseller' : ''}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-ember/10 px-3 py-1 text-sm font-bold text-ember">Rs {m.price}</span>
                </button>
              </motion.li>
            ))}
          </ul>
          {term && results.length === 0 && <p className="px-3 py-8 text-center text-ink/50">No dishes found for “{q}”</p>}
        </div>

        <div className="hidden items-center justify-between border-t border-black/5 px-6 py-3 text-xs text-ink/45 sm:flex">
          <span>
            <kbd className="rounded border border-black/10 px-1.5">↑</kbd> <kbd className="rounded border border-black/10 px-1.5">↓</kbd> navigate ·{' '}
            <kbd className="rounded border border-black/10 px-1.5">Enter</kbd> open · <kbd className="rounded border border-black/10 px-1.5">Esc</kbd> close
          </span>
          <button type="button" onClick={() => go(q.trim())} className="font-semibold text-ember hover:underline">
            View full menu →
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------- Icon nav item ---------- */
function NavIconLink({ to, icon: Icon, label, t }: { to: string; icon: ComponentType<{ className?: string }>; label: string; t: NavTheme }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `group flex items-center gap-2.5 rounded-full py-1.5 text-[15px] font-semibold transition-all duration-[250ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
          t.iconCircle ? 'pl-1.5 pr-4' : 'px-4'
        } ${isActive ? t.active : t.link}`
      }
    >
      {({ isActive }) =>
        t.iconCircle ? (
          <>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white shadow-[0_2px_6px_-2px_rgba(0,0,0,0.35)] transition-transform duration-[250ms] group-hover:-translate-y-0.5 group-hover:scale-105">
              <Icon className={`h-6 w-6 ${isActive ? t.iconActive : t.iconInactive}`} />
            </span>
            {label}
          </>
        ) : (
          <>
            <span className="grid h-9 w-7 shrink-0 place-items-center">
              <Icon className={`h-6 w-6 transition-transform duration-[250ms] group-hover:-translate-y-0.5 group-hover:scale-110 ${isActive ? t.iconActive : t.iconInactive}`} />
            </span>
            {label}
          </>
        )
      }
    </NavLink>
  )
}

const NAV_ITEMS = [
  { to: '/', icon: HomeIcon, label: 'Home' },
  { to: '/outlets', icon: LocationIcon, label: 'Location' },
  { to: '/about', icon: AboutIcon, label: 'About' },
  { to: '/blog', icon: BlogIcon, label: 'Blog' },
  { to: '/contact', icon: ContactIcon, label: 'Contact' },
]

export default function Navbar() {
  const { siteSettings } = useSiteStore()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [search, setSearch] = useState(false)
  const [t, setTheme] = useState<NavTheme>(loadNavTheme)
  useEffect(() => applyPageBg(loadPageBg()), [])
  const changeTheme = (th: NavTheme) => {
    setTheme(th)
    saveNavTheme(th.id)
  }
  const { pathname } = useLocation()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 20)
    setHidden(y > prev && y > 500 && !mobile)
  })
  useEffect(() => setMobile(false), [pathname])

  /* "/" opens search from anywhere (except while typing) */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !search && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [search])

  const isMenuPage = pathname === '/menu'

  return (
    <>
      <motion.header
        animate={{ y: !isMenuPage && hidden ? -100 : 0 }}
        transition={{ duration: 0.4, ease }}
        className={`fixed inset-x-0 top-0 z-50 transition-[box-shadow,background] duration-500 ${t.header} ${scrolled ? 'shadow-[0_10px_30px_-12px_rgba(60,0,0,0.45)]' : ''}`}
      >
        <div className="mx-auto flex h-[84px] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10 xl:gap-8">
          <div className="flex items-center gap-5 justify-self-start">
            <Link to="/" className="shrink-0" aria-label={siteSettings.siteName}>
              <motion.img src={siteSettings.logoUrl || '/logo.png'} alt={siteSettings.siteName} className={`h-14 ${t.logo}`} whileHover={{ rotate: -3, scale: 1.05 }} />
            </Link>
            {!isMenuPage && <span aria-hidden className={`hidden h-10 w-px xl:block ${t.logoDivider}`} />}
          </div>

          {!isMenuPage && (
            <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex" aria-label="Primary">
              {NAV_ITEMS.map((n, i) => (
                <div key={n.to} className="flex items-center gap-1">
                  {i > 0 && t.linkDivider && <span aria-hidden className={`h-6 w-px ${t.linkDivider}`} />}
                  <NavIconLink {...n} t={t} />
                </div>
              ))}
            </nav>
          )}

          <div className="flex items-center justify-self-end gap-2 lg:gap-3">
            {!isMenuPage && (
              <>
                <ThemeSwitcher t={t} onChange={changeTheme} />
                <SearchButton onOpen={() => setSearch(true)} t={t} />
                <Link
                  to="/menu"
                  className={`hidden items-center gap-2 rounded-full ${t.menuBtn} px-5 py-2.5 text-[15px] font-bold shadow-[0_6px_18px_-8px_rgba(0,0,0,0.5)] transition-all duration-[250ms] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-maroon sm:flex`}
                >
                  <MenuBookIcon className={`h-6 w-6 ${t.menuIcon}`} /> Menu
                </Link>
              </>
            )}
            <button onClick={() => setMobile(true)} aria-label="Open menu" className={`grid h-11 w-11 place-items-center rounded-full transition xl:hidden ${t.burger}`}>
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>{search && <SearchOverlay onClose={() => setSearch(false)} />}</AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[70] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-lenis-prevent>
            <div className="absolute inset-0 bg-coal/60 backdrop-blur" onClick={() => setMobile(false)} />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.4, ease }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-[340px] flex-col overflow-y-auto bg-[#FFFDF9] p-6 text-[#1E1412] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
                <img src={siteSettings.logoUrl || '/logo.png'} alt={siteSettings.siteName} className="h-11" />
                <button
                  onClick={() => setMobile(false)}
                  aria-label="Close"
                  className="grid h-10 w-10 place-items-center rounded-full bg-[#FDECEC] text-[#C80000] transition hover:bg-[#FBD5D5]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 space-y-2">
                {MOBILE_LINKS.map((l, i) => {
                  const Icon = l.Icon
                  return (
                    <motion.div
                      key={l.to}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.04, ease }}
                    >
                      <NavLink
                        to={l.to}
                        end
                        onClick={() => setMobile(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3.5 rounded-2xl px-4 py-3.5 font-sans text-[17px] font-bold transition ${
                            isActive
                              ? 'bg-gradient-to-r from-[#C80000] to-[#E8090C] text-white shadow-[0_8px_20px_-8px_rgba(200,0,0,0.6)]'
                              : 'text-[#1E1412] hover:bg-[#FDF0EE] hover:text-[#C80000]'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`h-5 w-5 shrink-0 ${isActive ? 'text-white' : 'text-[#C80000]'}`}
                              aria-hidden
                            />
                            <span>{l.label}</span>
                          </>
                        )}
                      </NavLink>
                    </motion.div>
                  )
                })}
              </nav>
              <div className="mt-auto border-t border-black/[0.06] pt-6">
                <a
                  href={`tel:${siteSettings.phone}`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#C80000]/20 bg-[#FDF0EE] py-3.5 font-bold text-[#C80000] transition hover:bg-[#FDE4E0]"
                >
                  <Phone className="h-5 w-5" /> {siteSettings.phone}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

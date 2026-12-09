/* Colour schemes for the navbar. Switch between them with the palette button in the header. */
export type NavTheme = {
  id: string
  label: string
  swatch: [string, string] // [background, accent] for the switcher preview
  header: string
  logo: string
  logoDivider: string
  link: string
  active: string
  iconCircle: boolean // white circle behind duotone icons (for dark backgrounds)
  iconInactive: string
  iconActive: string
  linkDivider: string | null // thin line between links
  search: string
  searchIcon: string
  menuBtn: string
  menuIcon: string
  burger: string
  switcher: string
}

const WHITE_OUTLINE_LOGO = '[filter:drop-shadow(0_0_1px_#fff)_drop-shadow(0_0_1px_#fff)_drop-shadow(0_2px_4px_rgba(0,0,0,0.35))]'

export const NAV_THEMES: NavTheme[] = [
  {
    id: 'red',
    label: 'Koila Red',
    swatch: ['#E60000', '#FFD600'],
    header: 'bg-[linear-gradient(90deg,#C40000_0%,#E60000_50%,#C40000_100%)] border-b border-white/10',
    logo: WHITE_OUTLINE_LOGO,
    logoDivider: 'bg-white/25',
    link: 'text-white hover:bg-white/10 hover:text-gold',
    active: 'bg-yellow-hero text-coal shadow-[0_4px_14px_-6px_rgba(255,214,0,0.8)]',
    iconCircle: true,
    iconInactive: 'text-[#D10000]',
    iconActive: 'text-[#D10000]',
    linkDivider: null,
    search: 'border-white/40 bg-cream',
    searchIcon: 'text-[#D10000]',
    menuBtn: 'bg-yellow-hero text-coal',
    menuIcon: 'text-[#D10000]',
    burger: 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20',
    switcher: 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20',
  },
  {
    id: 'yellow',
    label: 'Sunny Yellow',
    swatch: ['#FFD600', '#D10000'],
    header: 'bg-[linear-gradient(90deg,#FFC800_0%,#FFD600_50%,#FFC800_100%)] border-b border-black/5',
    logo: WHITE_OUTLINE_LOGO,
    logoDivider: 'bg-coal/25',
    link: 'text-coal hover:bg-black/5 hover:text-[#C40000]',
    active: 'bg-[#D10000] text-white shadow-[0_4px_14px_-6px_rgba(209,0,0,0.7)]',
    iconCircle: false,
    iconInactive: 'text-coal',
    iconActive: 'text-white',
    linkDivider: 'bg-coal/25',
    search: 'border-black/5 bg-white',
    searchIcon: 'text-[#D10000]',
    menuBtn: 'bg-[#D10000] text-white',
    menuIcon: 'text-yellow-hero',
    burger: 'bg-coal/10 text-coal ring-1 ring-coal/15 hover:bg-coal/15',
    switcher: 'bg-coal/10 text-coal ring-1 ring-coal/15 hover:bg-coal/15',
  },
  {
    id: 'maroon',
    label: 'Ember Maroon',
    swatch: ['#8a0000', '#FFD600'],
    header: 'bg-[linear-gradient(90deg,#7d0000_0%,#9e0000_45%,#8a0000_100%)] border-b border-white/10',
    logo: WHITE_OUTLINE_LOGO,
    logoDivider: 'bg-white/25',
    link: 'text-white hover:bg-white/10 hover:text-gold',
    active: 'bg-yellow-hero text-coal shadow-[0_4px_14px_-6px_rgba(255,214,0,0.8)]',
    iconCircle: true,
    iconInactive: 'text-[#D10000]',
    iconActive: 'text-[#D10000]',
    linkDivider: null,
    search: 'border-white/40 bg-cream',
    searchIcon: 'text-[#D10000]',
    menuBtn: 'bg-yellow-hero text-coal',
    menuIcon: 'text-[#D10000]',
    burger: 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20',
    switcher: 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20',
  },
  {
    id: 'white',
    label: 'Clean White',
    swatch: ['#FFFFFF', '#D10000'],
    header: 'bg-white border-b border-black/5',
    logo: '',
    logoDivider: 'bg-black/10',
    link: 'text-coal hover:bg-[#D10000]/5 hover:text-[#C40000]',
    active: 'bg-[#D10000] text-white shadow-[0_4px_14px_-6px_rgba(209,0,0,0.7)]',
    iconCircle: false,
    iconInactive: 'text-[#D10000]',
    iconActive: 'text-white',
    linkDivider: 'bg-black/10',
    search: 'border-black/10 bg-cream',
    searchIcon: 'text-[#D10000]',
    menuBtn: 'bg-yellow-hero text-coal',
    menuIcon: 'text-[#D10000]',
    burger: 'bg-coal text-white hover:bg-coal/85',
    switcher: 'bg-black/5 text-coal ring-1 ring-black/10 hover:bg-black/10',
  },
  {
    id: 'coal',
    label: 'Charcoal',
    swatch: ['#141110', '#FFD600'],
    header: 'bg-[linear-gradient(90deg,#141110_0%,#241c19_50%,#141110_100%)] border-b border-white/10',
    logo: '',
    logoDivider: 'bg-white/20',
    link: 'text-white/90 hover:bg-white/10 hover:text-gold',
    active: 'bg-yellow-hero text-coal shadow-[0_4px_14px_-6px_rgba(255,214,0,0.7)]',
    iconCircle: false,
    iconInactive: 'text-gold',
    iconActive: 'text-[#D10000]',
    linkDivider: 'bg-white/15',
    search: 'border-white/15 bg-white',
    searchIcon: 'text-[#D10000]',
    menuBtn: 'bg-[#D10000] text-white',
    menuIcon: 'text-yellow-hero',
    burger: 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20',
    switcher: 'bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20',
  },
]

/* Light page backgrounds — also picked from the palette switcher */
export type PageBg = { id: string; label: string; color: string }
export const PAGE_BGS: PageBg[] = [
  { id: 'cream', label: 'Warm Cream', color: '#FFF8EC' },
  { id: 'butter', label: 'Butter', color: '#FFF6D9' },
  { id: 'peach', label: 'Peach', color: '#FFF1E8' },
  { id: 'blush', label: 'Blush', color: '#FFF0F0' },
  { id: 'ivory', label: 'Ivory', color: '#FAF7F2' },
  { id: 'white', label: 'White', color: '#FFFFFF' },
]
const BG_KEY = 'ks-page-bg'
export const loadPageBg = (): PageBg => {
  try {
    const id = localStorage.getItem(BG_KEY)
    return PAGE_BGS.find((b) => b.id === id) ?? PAGE_BGS[0]
  } catch {
    return PAGE_BGS[0]
  }
}
export const applyPageBg = (bg: PageBg, persist = false) => {
  document.documentElement.style.setProperty('--page-bg', bg.color)
  if (persist) {
    try {
      localStorage.setItem(BG_KEY, bg.id)
    } catch {
      /* ignore */
    }
  }
}

const KEY = 'ks-nav-theme'
export const loadNavTheme = (): NavTheme => {
  try {
    const id = localStorage.getItem(KEY)
    return NAV_THEMES.find((t) => t.id === id) ?? NAV_THEMES[0]
  } catch {
    return NAV_THEMES[0]
  }
}
export const saveNavTheme = (id: string) => {
  try {
    localStorage.setItem(KEY, id)
  } catch {
    /* ignore */
  }
}

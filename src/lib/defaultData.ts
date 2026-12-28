import { BRANCHES, BRAND, CATEGORIES, GALLERY, MENU, OFFERS, POSTS, TESTIMONIALS } from '../data/site'

export type HomeSectionId =
  | 'hero'
  | 'offers'
  | 'popular'
  | 'about'
  | 'bestsellers'
  | 'location'
  | 'blog'
  | 'testimonials'
  | 'gallery'

export interface HomeSectionConfig {
  id: HomeSectionId
  label: string
  visible: boolean
  order: number
}

/** Where the hero "Explore Menu" button sends people. */
export type HeroButtonTarget =
  | { type: 'all' }
  | { type: 'category'; category: string }
  | { type: 'dishes'; dishIds: number[] }
  | { type: 'custom'; link: string }

/** A rectangle in % of the (cropped) slide image. */
export interface HeroRect {
  x: number
  y: number
  w: number
  h: number
}

/** A strip of a full-image slide that is revealed on its own during the entrance animation. */
export interface HeroTextBand extends HeroRect {
  effect: 'rise' | 'wipe' | 'pop'
}

/**
 * Shows the painted text block smaller: the original is hidden under a panel of the background colour
 * and a scaled copy (plus the Explore Menu button) is drawn on top.
 */
export interface HeroTextShrink {
  scale: number
  /** transform origin, % of the visible artwork */
  originX: number
  originY: number
  /** area holding the painted text (copied and scaled) */
  text: HeroRect
  /** outline (SVG polygon points, % of the visible artwork) hidden under the background-coloured panel */
  cover: string
  color: string
}

export type HeroFxPreset = 'grill' | 'food-steam' | 'coal-smoke' | 'lantern-steam' | 'none'

export interface HeroBannerItem {
  id: string
  /** 'image' = full designed artwork slide, 'classic' = the red text + photo layout. Missing = classic. */
  variant?: 'image' | 'classic'
  subtitle: string
  brandTitle: string
  brandAccent: string
  mainHeading: string
  nepaliHeading: string
  /** Classic slides: optional short line under the heading. */
  tagline?: string
  buttonText: string
  /** Legacy / custom link. Used when buttonTarget is missing or 'custom'. */
  buttonLink: string
  buttonTarget?: HeroButtonTarget
  desktopImage: string
  mobileImage: string
  displayOrder: number
  isActive: boolean
  /** Seconds the slide stays on screen after its entrance animation. */
  holdSeconds?: number
  /** % of the image height to hide from the top (e.g. a mock-up navbar baked into the artwork). */
  cropTop?: number
  /** Where the Explore Menu button sits on the artwork, so the real button covers the painted one. */
  buttonRect?: HeroRect
  /** Text strips animated in one by one. Only valid for the artwork they were measured on. */
  textBands?: HeroTextBand[]
  /** Image area (from this % across) that is revealed first as the 'photo' half. */
  photoFrom?: number
  /** Vertical point (0–1 of the visible artwork) kept centred when the slide is cropped to fit. */
  focusY?: number
  textShrink?: HeroTextShrink
  /** Phones: show the text block and the photo stacked, as two views of the artwork (% regions). */
  mobileSplit?: { text: HeroRect; photo: HeroRect; bg: string }
  fxPreset?: HeroFxPreset
}

export interface AboutConfig {
  isPageVisible?: boolean
  eyebrow: string
  headingDesktopLine1: string
  headingDesktopLine2: string
  headingDesktopAccent: string
  headingMobileLine1: string
  headingMobileLine2: string
  headingMobileAccent: string
  descriptionDesktop: string
  descriptionMobile: string
  desktopImage: string
  mobileImage: string
  buttonText: string
  buttonLink: string
  milestones: { year: string; title: string; description: string }[]
  /** About page: the founder section */
  founder: FounderConfig
}

export interface FounderConfig {
  eyebrow: string
  heading: string
  /** paragraphs separated by a blank line */
  story: string
  name: string
  role: string
  image: string
}

export interface PopularConfig {
  headingPrefix: string
  headingAccent: string
  buttonText: string
  buttonLink: string
}

export interface BestsellersConfig {
  eyebrow: string
  heading: string
  accent: string
  buttonText: string
  buttonLink: string
}

export interface HomepageSectionsMeta {
  offersHeading: string
  offersHint: string
  blogEyebrow: string
  blogHeading: string
  blogAccent: string
  blogButtonText: string
  testimonialsEyebrow: string
  testimonialsHeading: string
  testimonialsAccent: string
  galleryEyebrow: string
  galleryHeading: string
  galleryAccent: string
  galleryButtonText: string
}

export interface NavLinkItem {
  label: string
  to: string
  visible: boolean
}

export interface SiteSettingsConfig {
  siteName: string
  tagline: string
  logoUrl: string
  faviconUrl: string
  phone: string
  tollFree: string
  whatsapp: string
  /** Number the Contact form's "Send on WhatsApp" button messages (digits, with country code). */
  formWhatsapp: string
  email: string
  address: string
  hours: string
  mapLink: string
  mapEmbed: string
  socials: {
    facebook: string
    instagram: string
    tiktok: string
    youtube: string
  }
  navLinks: NavLinkItem[]
  footerDescription: string
  newsletterHeading: string
  newsletterSubheading: string
  copyrightText: string
  floatingCallEnabled: boolean
  floatingCallNumber: string
  seoTitle: string
  seoDescription: string
  cloudinaryCloudName: string
  cloudinaryUploadPreset: string
  /** Navbar colour scheme id (see components/navThemes.ts) */
  navTheme: string
  /** Show dish & package prices on the website. Off = no price anywhere. */
  showPrices: boolean
  /** Google Reviews section: your star rating & total reviews as shown on Google (0 = hide), and your Google listing link. */
  googleRating: number
  googleReviewCount: number
  googleReviewsUrl: string
  /** Page background id (see components/navThemes.ts) */
  pageBg: string
}

export const DEFAULT_HOME_SECTIONS: HomeSectionConfig[] = [
  { id: 'hero', label: 'Hero Banner', visible: true, order: 1 },
  { id: 'offers', label: 'Offers Strip', visible: true, order: 2 },
  { id: 'popular', label: 'Popular Items', visible: true, order: 3 },
  { id: 'about', label: 'About Us Story', visible: true, order: 4 },
  { id: 'bestsellers', label: 'Our Most Loved Dishes', visible: true, order: 5 },
  { id: 'location', label: 'Our Location', visible: true, order: 6 },
  { id: 'blog', label: 'Blog Preview', visible: true, order: 7 },
  { id: 'testimonials', label: 'Customer Reviews', visible: true, order: 8 },
  { id: 'gallery', label: 'Moments by the Fire (Gallery)', visible: true, order: 9 },
]

/** KOiLA SEKUWA, Devkota Sadak, Kathmandu — the main outlet's pin. */
export const MAIN_LOCATION_NAME = 'Devkota Sadak, Kathmandu'
export const MAIN_ADDRESS = 'KOiLA SEKUWA, Devkota Sadak, Kathmandu 44600'
export const MAIN_MAP_LINK = 'https://maps.app.goo.gl/6cdU7Dgc2416n7iD7'
export const MAIN_MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.5!2d85.338135!3d27.6980685!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb19f44bfa747d%3A0x9da51967239b8fbc!2sKOiLA%20SEKUWA!5e0!3m2!1sen!2snp'
/** Old placeholder map values (Kalanki, raw coordinate-only query, or generic search query) are swapped for the exact place pin. */
export const isOldMap = (v?: string | null) =>
  !v || /kalanki|27\.6980685,85\.338135|q=KOiLA\+SEKUWA/i.test(v)

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: 'hero-1',
    variant: 'classic',
    subtitle: 'Welcome to',
    brandTitle: 'KOILA',
    brandAccent: 'SEKUWA',
    mainHeading: 'सेकुवा खाने मुड छ?',
    nepaliHeading: 'कोइला छ नि!',
    buttonText: 'Explore Menu',
    buttonLink: '/menu',
    buttonTarget: { type: 'all' },
    desktopImage: '/images/hero-person-1536.webp',
    mobileImage: '/images/hero-person-900.webp',
    displayOrder: 1,
    isActive: true,
    holdSeconds: 5,
  },
  {
    id: 'hero-fish-tash',
    variant: 'classic',
    subtitle: 'Welcome to',
    brandTitle: 'KOILA',
    brandAccent: 'SEKUWA',
    mainHeading: 'माछा खाने मन छ?',
    nepaliHeading: 'फिस तास छ नि!',
    tagline: 'कोइलामा पोलेको ताजा माछा — मसला र धुवाँको मज्जा',
    buttonText: 'Explore Menu',
    buttonLink: '/menu',
    buttonTarget: { type: 'all' },
    desktopImage: '/images/fisstass.webp',
    mobileImage: '/images/fisstass.webp',
    displayOrder: 2,
    isActive: true,
    holdSeconds: 5,
    fxPreset: 'food-steam',
  },
  {
    id: 'hero-family',
    variant: 'classic',
    subtitle: 'Welcome to',
    brandTitle: 'KOILA',
    brandAccent: 'SEKUWA',
    mainHeading: 'आज परिवारसँग?',
    nepaliHeading: 'कोइला जाऔं!',
    tagline: 'Sekuwa · Fish Tash · Momo — सबै एउटै टेबलमा',
    buttonText: 'Explore Menu',
    buttonLink: '/menu',
    buttonTarget: { type: 'all' },
    desktopImage: '/images/family.webp',
    mobileImage: '/images/family.webp',
    displayOrder: 3,
    isActive: true,
    holdSeconds: 5,
    fxPreset: 'food-steam',
  },
]

/** Resolve the Explore Menu link for a hero slide. */
export function heroButtonHref(b: Pick<HeroBannerItem, 'buttonLink' | 'buttonTarget'>): string {
  const t = b.buttonTarget
  if (!t) return b.buttonLink || '/menu'
  switch (t.type) {
    case 'category':
      return t.category ? `/menu?cat=${encodeURIComponent(t.category)}` : '/menu'
    case 'dishes':
      return t.dishIds?.length ? `/menu?items=${t.dishIds.join(',')}` : '/menu'
    case 'custom':
      return t.link || b.buttonLink || '/menu'
    default:
      return '/menu'
  }
}

/** Old saved Fish Tash / Family slides used flat artwork images — swap in the redesigned live-text slide, keeping the admin's choices. */
function redesignOldArtwork(b: HeroBannerItem): HeroBannerItem {
  const def = DEFAULT_HERO_BANNERS.find((d) => d.id === b.id)
  if (!def || !b.desktopImage?.startsWith('/images/hero-slide-')) return b
  return { ...def, isActive: b.isActive, displayOrder: b.displayOrder, holdSeconds: b.holdSeconds, buttonText: b.buttonText, buttonLink: b.buttonLink, buttonTarget: b.buttonTarget }
}

/**
 * Hero banners saved before the slider existed have no `variant`. Keep them first (as classic
 * slides, unchanged) and add the artwork slides after them.
 */
export function upgradeHeroBanners(stored: HeroBannerItem[]): HeroBannerItem[] {
  if (!Array.isArray(stored) || !stored.length) return DEFAULT_HERO_BANNERS
  if (stored.some((b) => b.variant)) return stored.map(redesignOldArtwork)
  const artwork = DEFAULT_HERO_BANNERS.filter((b) => b.id !== 'hero-1')
  const classic = [...stored].sort((a, b) => a.displayOrder - b.displayOrder).map((b, i) => ({ ...b, variant: 'classic' as const, displayOrder: i + 1 }))
  return [...classic, ...artwork.map((b, i) => ({ ...b, displayOrder: classic.length + i + 1 }))]
}

export const DEFAULT_ABOUT: AboutConfig = {
  isPageVisible: true,
  eyebrow: 'About Us',
  headingDesktopLine1: 'Our Story, Served',
  headingDesktopLine2: 'with',
  headingDesktopAccent: 'Smoke and Spice',
  headingMobileLine1: 'The Story Behind',
  headingMobileLine2: 'Koila',
  headingMobileAccent: 'Sekuwa',
  descriptionDesktop:
    'Koila Sekuwa was born from a simple love for Nepali street flavours — juicy sekuwa, fresh ingredients, and the soulful taste of charcoal grilling. We bring people together over food that’s authentic, flavourful, and always made with care.',
  descriptionMobile:
    'Born in Nepal with a love for fire-grilled flavour, Koila Sekuwa brings authentic, smoky sekuwa made from fresh ingredients, traditional marination, and genuine hospitality.',
  desktopImage: '/images/our story.png',
  mobileImage: '/images/our story.png',
  buttonText: 'Our Story',
  buttonLink: '/about',
  milestones: [
    { year: '2009', title: 'The first grill', description: 'A single charcoal grill and a family recipe on a Battisputali street corner.' },
    { year: '2013', title: 'First restaurant', description: 'Queues grew long enough to open our first sit-down Koila Sekuwa outlet.' },
    { year: '2017', title: 'Jhaneko is born', description: 'Our now-iconic Jhaneko Sekuwa — tempered with ghee & jimbu — joins the menu.' },
    { year: '2021', title: 'Catering & events', description: 'Live koila counters at weddings, corporate events and festivals.' },
    { year: '2026', title: '5+ outlets & franchise', description: 'Expanding across Nepal with partners who share our love for fire.' },
  ],
  founder: {
    eyebrow: 'Our Founder',
    heading: 'The Founder of Koila Sekuwa',
    story:
      'Koila Sekuwa began with one simple belief — that real sekuwa needs real charcoal, honest spices and a lot of patience at the grill.\n\nWhat started as a single koila grill and a family marinade has grown into a place where families and friends come together over smoky, flame-kissed flavours. That same passion still guides every skewer we serve today.',
    name: 'Riyuk Kushwaha',
    role: 'Founder, Koila Sekuwa',
    image: '/images/founder.png',
  },
}

export const DEFAULT_POPULAR_CONFIG: PopularConfig = {
  headingPrefix: 'Popular',
  headingAccent: 'Items',
  buttonText: 'View All',
  buttonLink: '/menu',
}

export const DEFAULT_BESTSELLERS_CONFIG: BestsellersConfig = {
  eyebrow: 'From the grill',
  heading: 'Our Most Loved',
  accent: 'Dishes',
  buttonText: 'View Full Menu',
  buttonLink: '/menu',
}

export const DEFAULT_SECTIONS_META: HomepageSectionsMeta = {
  offersHeading: 'Offers',
  offersHint: 'Tap a coupon to copy',
  blogEyebrow: 'Behind the Grill',
  blogHeading: 'Stories From the',
  blogAccent: 'Kitchen',
  blogButtonText: 'All articles',
  testimonialsEyebrow: 'Guest love',
  testimonialsHeading: 'What Our Guests',
  testimonialsAccent: 'Say',
  galleryEyebrow: '@koilasekuwa',
  galleryHeading: 'Moments by the',
  galleryAccent: 'Fire',
  galleryButtonText: 'Open gallery',
}

export const DEFAULT_SITE_SETTINGS: SiteSettingsConfig = {
  siteName: BRAND.name,
  tagline: BRAND.tagline,
  logoUrl: '/logo.webp',
  faviconUrl: '/logo.webp',
  phone: '+977 9802349767',
  tollFree: BRAND.tollFree,
  whatsapp: '9779802349767',
  formWhatsapp: '9779860119198',
  email: 'info@koilasekuwa.com',
  address: MAIN_ADDRESS,
  hours: 'Sun – Sat : 11:00 AM – 10:00 PM',
  mapLink: MAIN_MAP_LINK,
  mapEmbed: MAIN_MAP_EMBED,
  socials: { ...BRAND.socials },
  navLinks: [
    { label: 'Home', to: '/', visible: true },
    { label: 'Menu', to: '/menu', visible: true },
    { label: 'Location', to: '/outlets', visible: true },
    { label: 'About Us', to: '/about', visible: true },
    { label: 'Blog', to: '/blog', visible: true },
    { label: 'Contact', to: '/contact', visible: true },
  ],
  footerDescription: `${BRAND.tagline} Authentic Nepali sekuwa, slow-fired over real charcoal since the very first skewer.`,
  newsletterHeading: 'Get the latest offers',
  newsletterSubheading: 'New dishes, festive deals and events — straight to your inbox.',
  copyrightText: 'Copyright © 2026 Koila Sekuwa Pvt. Ltd. All Rights Reserved.',
  floatingCallEnabled: true,
  floatingCallNumber: '9718240999',
  seoTitle: 'Koila Sekuwa | Authentic Charcoal Grilled Sekuwa',
  seoDescription: 'Koila Sekuwa — authentic Nepali charcoal-grilled sekuwa. Smoky, spicy, slow-fired over real koila (coal).',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
  navTheme: 'red',
  showPrices: true,
  googleRating: 0,
  googleReviewCount: 0,
  googleReviewsUrl: MAIN_MAP_LINK,
  pageBg: 'cream',
}

export const DEFAULT_POPULAR_IDS = [1, 14, 41, 2, 3, 4, 21, 13, 5]

export { BRANCHES, CATEGORIES, GALLERY, MENU, OFFERS, POSTS, TESTIMONIALS }

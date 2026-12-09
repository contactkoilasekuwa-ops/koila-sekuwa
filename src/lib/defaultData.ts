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

export interface HeroBannerItem {
  id: string
  subtitle: string
  brandTitle: string
  brandAccent: string
  mainHeading: string
  nepaliHeading: string
  buttonText: string
  buttonLink: string
  desktopImage: string
  mobileImage: string
  displayOrder: number
  isActive: boolean
}

export interface AboutConfig {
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

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: 'hero-1',
    subtitle: 'Welcome to',
    brandTitle: 'KOILA',
    brandAccent: 'SEKUWA',
    mainHeading: 'सेकुवा खाने मुड छ?',
    nepaliHeading: 'कोइला छ नि!',
    buttonText: 'Explore Menu',
    buttonLink: '/menu',
    desktopImage: '/images/hero-person-1536.webp',
    mobileImage: '/images/hero-person-900.webp',
    displayOrder: 1,
    isActive: true,
  },
]

export const DEFAULT_ABOUT: AboutConfig = {
  eyebrow: 'About Us',
  headingDesktopLine1: 'Our Story, Served',
  headingDesktopLine2: 'with',
  headingDesktopAccent: 'Smoke & Spice',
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
  logoUrl: '/logo.png',
  faviconUrl: '/logo.png',
  phone: '+977 9802349767',
  tollFree: BRAND.tollFree,
  whatsapp: '9779802349767',
  email: 'info@koilasekuwa.com',
  address: 'Ring Road, Kalanki-14, Kathmandu, Nepal',
  hours: 'Sun – Sat : 11:00 AM – 10:00 PM',
  mapLink: 'https://www.google.com/maps/search/?api=1&query=Kalanki+Kathmandu',
  mapEmbed: 'https://maps.google.com/maps?q=Kalanki,Kathmandu,Nepal&z=15&output=embed',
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
  floatingCallNumber: '+977 9802349767',
  seoTitle: 'Koila Sekuwa | Authentic Charcoal Grilled Sekuwa',
  seoDescription: 'Koila Sekuwa — authentic Nepali charcoal-grilled sekuwa. Smoky, spicy, slow-fired over real koila (coal).',
  cloudinaryCloudName: '',
  cloudinaryUploadPreset: '',
}

export const DEFAULT_POPULAR_IDS = [1, 14, 41, 2, 3, 4, 21, 13, 5]

export { BRANCHES, CATEGORIES, GALLERY, MENU, OFFERS, POSTS, TESTIMONIALS }

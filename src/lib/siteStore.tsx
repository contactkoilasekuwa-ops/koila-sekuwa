import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import {
  BRANCHES,
  CATEGORIES,
  DEFAULT_ABOUT,
  DEFAULT_BESTSELLERS_CONFIG,
  DEFAULT_HERO_BANNERS,
  MAIN_ADDRESS,
  MAIN_LOCATION_NAME,
  MAIN_MAP_EMBED,
  MAIN_MAP_LINK,
  isOldMap,
  DEFAULT_HOME_SECTIONS,
  DEFAULT_POPULAR_CONFIG,
  DEFAULT_POPULAR_IDS,
  DEFAULT_SECTIONS_META,
  DEFAULT_SITE_SETTINGS,
  GALLERY,
  MENU,
  OFFERS,
  POSTS,
  TESTIMONIALS,
  upgradeHeroBanners,
  type AboutConfig,
  type BestsellersConfig,
  type HeroBannerItem,
  type HomepageSectionsMeta,
  type HomeSectionConfig,
  type PopularConfig,
  type SiteSettingsConfig,
} from './defaultData'

export interface DbCategory {
  id: string
  name: string
  image: string
  display_order: number
  is_visible: boolean
}

export interface DbMenuItem {
  id: number
  name: string
  category: string
  price: number
  discount_price?: number | null
  image?: string
  description: string
  veg: boolean
  spice_level: number
  bestseller: boolean
  is_popular: boolean
  popular_order: number
  popular_badge: string
  popular_rating: number
  popular_reviews: number
  is_available: boolean
  display_order: number
}

export interface DbLocation {
  id: string
  name: string
  area: string
  address: string
  description: string
  phone: string
  hours: string
  image: string
  additional_images: string[]
  map_link: string
  map_embed: string
  is_primary: boolean
  is_active: boolean
  display_order: number
}

export interface DbOffer {
  id: string
  title: string
  subtitle: string
  code: string
  tone: 'red' | 'gold'
  discount_text: string
  banner_image: string
  start_date: string | null
  end_date: string | null
  is_active: boolean
  display_order: number
}

export interface DbReview {
  id: string
  customer_name: string
  role: string
  photo: string
  rating: number
  review_text: string
  status: 'pending' | 'approved' | 'rejected'
  show_on_homepage: boolean
  is_visible: boolean
  display_order: number
}

export interface DbHappyMember {
  id: string
  customer_name: string
  caption: string
  photo: string
  location_id: string
  has_permission: boolean
  is_featured: boolean
  is_visible: boolean
  display_order: number
}

export interface DbArticle {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  cover_image: string
  author: string
  tag: string
  read_time: string
  published_at: string
  status: 'draft' | 'published'
  is_featured: boolean
  seo_title: string
  seo_description: string
}

export interface DbGalleryItem {
  id: string
  title: string
  category: string
  image: string
  is_visible: boolean
  display_order: number
}

export interface DbContactMessage {
  id: string
  type: 'contact' | 'reservation' | 'newsletter' | 'enquiry'
  name: string
  email: string
  phone: string
  message: string
  meta: Record<string, unknown>
  status: 'unread' | 'read' | 'resolved'
  created_at: string
}

export interface DbActivityLog {
  id: string
  action: string
  module: string
  details: string
  created_at: string
}

const FALLBACK_CATEGORIES: DbCategory[] = CATEGORIES.map((c, i) => ({
  id: c.id,
  name: c.name,
  image: c.image,
  display_order: i + 1,
  is_visible: true,
}))

const POPULAR_META: Record<number, { badge: string; rating: number; reviews: number }> = {
  1: { badge: 'Best Seller', rating: 4.9, reviews: 128 },
  14: { badge: 'Best Seller', rating: 4.8, reviews: 112 },
  41: { badge: 'Popular', rating: 4.7, reviews: 84 },
  2: { badge: 'Popular', rating: 4.9, reviews: 96 },
  3: { badge: 'Popular', rating: 4.8, reviews: 91 },
  4: { badge: 'Must Try', rating: 4.7, reviews: 83 },
  21: { badge: 'Spicy', rating: 4.8, reviews: 74 },
  13: { badge: "Chef's Pick", rating: 4.9, reviews: 67 },
  5: { badge: 'Must Try', rating: 4.7, reviews: 59 },
}

const FALLBACK_MENU: DbMenuItem[] = MENU.map((m, i) => {
  const popIdx = DEFAULT_POPULAR_IDS.indexOf(m.id)
  const meta = POPULAR_META[m.id]
  return {
    id: m.id,
    name: m.name,
    category: m.category,
    price: m.price,
    discount_price: null,
    image: m.image ?? '',
    description: m.desc,
    veg: m.veg,
    spice_level: m.spicy ?? 0,
    bestseller: !!m.bestseller,
    is_popular: popIdx !== -1,
    popular_order: popIdx !== -1 ? popIdx + 1 : 99,
    popular_badge: meta?.badge ?? 'Popular',
    popular_rating: meta?.rating ?? 4.8,
    popular_reviews: meta?.reviews ?? 45,
    is_available: true,
    display_order: i + 1,
  }
})

const FALLBACK_LOCATIONS: DbLocation[] = [
  {
    id: 'kalanki',
    name: MAIN_LOCATION_NAME,
    area: 'Kathmandu',
    address: MAIN_ADDRESS,
    description: 'Visit our outlet and enjoy authentic Koila Sekuwa, delicious food, and a great dine-in experience.',
    phone: '+977 9802349767',
    hours: 'Sun – Sat : 11:00 AM – 10:00 PM',
    image: '/images/interior-1.jpg',
    additional_images: ['/images/interior-2.jpg', '/images/interior-3.jpg'],
    map_link: MAIN_MAP_LINK,
    map_embed: MAIN_MAP_EMBED,
    is_primary: true,
    is_active: true,
    display_order: 1,
  },
  ...BRANCHES.map((b, i) => ({
    id: b.id,
    name: b.name,
    area: b.area,
    address: b.address,
    description: `${b.name} outlet serving authentic charcoal-grilled sekuwa.`,
    phone: b.phone,
    hours: b.hours,
    image: b.image,
    additional_images: [],
    map_link: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.map)}`,
    map_embed: `https://maps.google.com/maps?q=${encodeURIComponent(b.map)}&z=15&output=embed`,
    is_primary: false,
    is_active: true,
    display_order: i + 2,
  })),
]

const FALLBACK_OFFERS: DbOffer[] = OFFERS.map((o, i) => ({
  id: `offer-${i + 1}`,
  title: o.title,
  subtitle: o.sub,
  code: o.code,
  tone: o.tone,
  discount_text: o.title,
  banner_image: '',
  start_date: null,
  end_date: null,
  is_active: true,
  display_order: i + 1,
}))

const FALLBACK_REVIEWS: DbReview[] = TESTIMONIALS.map((t, i) => ({
  id: `rev-${i + 1}`,
  customer_name: t.name,
  role: t.role,
  photo: '',
  rating: t.rating,
  review_text: t.text,
  status: 'approved',
  show_on_homepage: true,
  is_visible: true,
  display_order: i + 1,
}))

const FALLBACK_ARTICLES: DbArticle[] = POSTS.map((p, i) => ({
  id: `post-${i + 1}`,
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  content: p.body.join('\n\n'),
  cover_image: p.image,
  author: 'Koila Sekuwa Team',
  tag: p.tag,
  read_time: p.readTime,
  published_at: p.date,
  status: 'published',
  is_featured: i === 0,
  seo_title: p.title,
  seo_description: p.excerpt,
}))

const FALLBACK_GALLERY: DbGalleryItem[] = GALLERY.map((g, i) => ({
  id: `gal-${i + 1}`,
  title: g.title,
  category: g.cat,
  image: g.src,
  is_visible: true,
  display_order: i + 1,
}))

interface SiteStoreValue {
  loading: boolean
  dbReady: boolean
  categories: DbCategory[]
  menuItems: DbMenuItem[]
  locations: DbLocation[]
  offers: DbOffer[]
  reviews: DbReview[]
  happyMembers: DbHappyMember[]
  articles: DbArticle[]
  gallery: DbGalleryItem[]
  homeSections: HomeSectionConfig[]
  heroBanners: HeroBannerItem[]
  aboutConfig: AboutConfig
  popularConfig: PopularConfig
  bestsellersConfig: BestsellersConfig
  sectionsMeta: HomepageSectionsMeta
  siteSettings: SiteSettingsConfig
  refresh: () => Promise<void>
  seedDefaults: () => Promise<void>
  logActivity: (action: string, module: string, details?: string) => Promise<void>
}

const SiteStoreContext = createContext<SiteStoreValue | null>(null)

export function SiteStoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [dbReady, setDbReady] = useState(false)
  const [categories, setCategories] = useState<DbCategory[]>(FALLBACK_CATEGORIES)
  const [menuItems, setMenuItems] = useState<DbMenuItem[]>(FALLBACK_MENU)
  const [locations, setLocations] = useState<DbLocation[]>(FALLBACK_LOCATIONS)
  const [offers, setOffers] = useState<DbOffer[]>(FALLBACK_OFFERS)
  const [reviews, setReviews] = useState<DbReview[]>(FALLBACK_REVIEWS)
  const [happyMembers, setHappyMembers] = useState<DbHappyMember[]>([])
  const [articles, setArticles] = useState<DbArticle[]>(FALLBACK_ARTICLES)
  const [gallery, setGallery] = useState<DbGalleryItem[]>(FALLBACK_GALLERY)
  const [homeSections, setHomeSections] = useState<HomeSectionConfig[]>(DEFAULT_HOME_SECTIONS)
  const [heroBanners, setHeroBanners] = useState<HeroBannerItem[]>(DEFAULT_HERO_BANNERS)
  const [aboutConfig, setAboutConfig] = useState<AboutConfig>(DEFAULT_ABOUT)
  const [popularConfig, setPopularConfig] = useState<PopularConfig>(DEFAULT_POPULAR_CONFIG)
  const [bestsellersConfig, setBestsellersConfig] = useState<BestsellersConfig>(DEFAULT_BESTSELLERS_CONFIG)
  const [sectionsMeta, setSectionsMeta] = useState<HomepageSectionsMeta>(DEFAULT_SECTIONS_META)
  const [siteSettings, setSiteSettings] = useState<SiteSettingsConfig>(DEFAULT_SITE_SETTINGS)

  const refresh = useCallback(async () => {
    try {
      const [
        catRes,
        menuRes,
        locRes,
        offerRes,
        revRes,
        hmRes,
        artRes,
        galRes,
        setRes,
      ] = await Promise.all([
        supabase.from('categories').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_items').select('*').order('display_order', { ascending: true }),
        supabase.from('locations').select('*').order('display_order', { ascending: true }),
        supabase.from('offers').select('*').order('display_order', { ascending: true }),
        supabase.from('reviews').select('*').order('display_order', { ascending: true }),
        supabase.from('happy_members').select('*').order('display_order', { ascending: true }),
        supabase.from('articles').select('*').order('created_at', { ascending: false }),
        supabase.from('gallery_items').select('*').order('display_order', { ascending: true }),
        supabase.from('site_settings').select('*'),
      ])

      if (catRes.error) {
        // Tables not yet created in Supabase — keep fallback data
        setDbReady(false)
        setLoading(false)
        return
      }

      setDbReady(true)

      setCategories((catRes.data ?? []) as DbCategory[])
      setMenuItems((menuRes.data ?? []) as DbMenuItem[])
      setLocations(
        ((locRes.data ?? []) as DbLocation[]).map((l) =>
          l.is_primary
            ? {
                ...l,
                name: isOldMap(l.name) ? MAIN_LOCATION_NAME : l.name,
                address: isOldMap(l.address) ? MAIN_ADDRESS : l.address,
                map_link: isOldMap(l.map_link) ? MAIN_MAP_LINK : l.map_link, map_embed: isOldMap(l.map_embed) ? MAIN_MAP_EMBED : l.map_embed,
              }
            : l,
        ),
      )
      
      // Fix: Always use database data as source of truth
      console.log('📊 SITESTORE: Offers from database:', {
        error: offerRes.error,
        dataLength: offerRes.data?.length,
        data: offerRes.data
      })
      setOffers((offerRes.data ?? []) as DbOffer[])
      
      setReviews((revRes.data ?? []) as DbReview[])
      setHappyMembers((hmRes.data ?? []) as DbHappyMember[])
      setArticles((artRes.data ?? []) as DbArticle[])
      setGallery((galRes.data ?? []) as DbGalleryItem[])

      if (setRes.data?.length) {
        const map = Object.fromEntries(setRes.data.map((r) => [r.key, r.value]))
        if (map.home_sections) setHomeSections(map.home_sections as HomeSectionConfig[])
        if (map.hero_banners) setHeroBanners(upgradeHeroBanners(map.hero_banners as HeroBannerItem[]))
        if (map.about_config) setAboutConfig({ ...DEFAULT_ABOUT, ...map.about_config, founder: { ...DEFAULT_ABOUT.founder, ...map.about_config.founder } })
        if (map.popular_config) setPopularConfig({ ...DEFAULT_POPULAR_CONFIG, ...map.popular_config })
        if (map.bestsellers_config) setBestsellersConfig({ ...DEFAULT_BESTSELLERS_CONFIG, ...map.bestsellers_config })
        if (map.sections_meta) setSectionsMeta({ ...DEFAULT_SECTIONS_META, ...map.sections_meta })
        if (map.site_settings) {
          const ss = { ...DEFAULT_SITE_SETTINGS, ...map.site_settings } as SiteSettingsConfig
          if (isOldMap(ss.mapLink)) ss.mapLink = MAIN_MAP_LINK
          if (isOldMap(ss.mapEmbed)) ss.mapEmbed = MAIN_MAP_EMBED
          if (isOldMap(ss.address)) ss.address = MAIN_ADDRESS
          if (!ss.logoUrl || ss.logoUrl === '/logo.png') ss.logoUrl = '/logo.webp'
          if (!ss.faviconUrl || ss.faviconUrl === '/logo.png') ss.faviconUrl = '/logo.webp'
          setSiteSettings(ss)
        }
      }
    } catch {
      setDbReady(false)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Apply SEO title, description & favicon dynamically
  useEffect(() => {
    if (siteSettings.seoTitle) document.title = siteSettings.seoTitle
    const desc = document.querySelector('meta[name="description"]')
    if (desc && siteSettings.seoDescription) desc.setAttribute('content', siteSettings.seoDescription)
    const fav = document.querySelector('link[rel="icon"]')
    if (fav && siteSettings.faviconUrl) fav.setAttribute('href', siteSettings.faviconUrl)
  }, [siteSettings.seoTitle, siteSettings.seoDescription, siteSettings.faviconUrl])

  const logActivity = useCallback(async (action: string, module: string, details = '') => {
    try {
      await supabase.from('activity_logs').insert({ action, module, details })
    } catch {
      // non-fatal
    }
  }, [])

  const seedDefaults = useCallback(async () => {
    const { data: existingCats } = await supabase.from('categories').select('id').limit(1)
    if (!existingCats?.length) {
      await supabase.from('categories').upsert(FALLBACK_CATEGORIES)
    }
    const { data: existingMenu } = await supabase.from('menu_items').select('id').limit(1)
    if (!existingMenu?.length) {
      await supabase.from('menu_items').insert(FALLBACK_MENU.map(({ id: _id, ...rest }) => rest))
    }
    const { data: existingLocs } = await supabase.from('locations').select('id').limit(1)
    if (!existingLocs?.length) {
      await supabase.from('locations').upsert(FALLBACK_LOCATIONS)
    }
    const { data: existingOffers } = await supabase.from('offers').select('id').limit(1)
    if (!existingOffers?.length) {
      await supabase.from('offers').insert(
        FALLBACK_OFFERS.map(({ id: _id, ...rest }) => rest),
      )
    }
    const { data: existingReviews } = await supabase.from('reviews').select('id').limit(1)
    if (!existingReviews?.length) {
      await supabase.from('reviews').insert(
        FALLBACK_REVIEWS.map(({ id: _id, ...rest }) => rest),
      )
    }
    const { data: existingArticles } = await supabase.from('articles').select('id').limit(1)
    if (!existingArticles?.length) {
      await supabase.from('articles').upsert(
        FALLBACK_ARTICLES.map(({ id: _id, ...rest }) => rest),
        { onConflict: 'slug' },
      )
    }
    const { data: existingGallery } = await supabase.from('gallery_items').select('id').limit(1)
    if (!existingGallery?.length) {
      await supabase.from('gallery_items').insert(
        FALLBACK_GALLERY.map(({ id: _id, ...rest }) => rest),
      )
    }

    await supabase.from('site_settings').upsert([
      { key: 'home_sections', value: DEFAULT_HOME_SECTIONS },
      { key: 'hero_banners', value: DEFAULT_HERO_BANNERS },
      { key: 'about_config', value: DEFAULT_ABOUT },
      { key: 'popular_config', value: DEFAULT_POPULAR_CONFIG },
      { key: 'bestsellers_config', value: DEFAULT_BESTSELLERS_CONFIG },
      { key: 'sections_meta', value: DEFAULT_SECTIONS_META },
      { key: 'site_settings', value: DEFAULT_SITE_SETTINGS },
    ])

    await logActivity('Seeded initial website content', 'System', 'Populated default Koila Sekuwa data')
    await refresh()
  }, [logActivity, refresh])

  return (
    <SiteStoreContext.Provider
      value={{
        loading,
        dbReady,
        categories,
        menuItems,
        locations,
        offers,
        reviews,
        happyMembers,
        articles,
        gallery,
        homeSections,
        heroBanners,
        aboutConfig,
        popularConfig,
        bestsellersConfig,
        sectionsMeta,
        siteSettings,
        refresh,
        seedDefaults,
        logActivity,
      }}
    >
      {children}
    </SiteStoreContext.Provider>
  )
}

export function useSiteStore() {
  const ctx = useContext(SiteStoreContext)
  if (!ctx) throw new Error('useSiteStore must be used inside SiteStoreProvider')
  return ctx
}

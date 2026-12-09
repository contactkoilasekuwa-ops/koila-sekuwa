export const BRAND = {
  name: 'Koila Sekuwa',
  tagline: 'Fired on real koila. Loved like home.',
  phone: '+977 980-0000000',
  tollFree: '01-5900000',
  email: 'hello@koilasekuwa.com',
  address: 'Battisputali, Kathmandu, Nepal',
  hours: 'Every day · 11:00 AM – 10:30 PM',
  socials: {
    facebook: 'https://www.facebook.com/KoilaSekuwa',
    instagram: 'https://instagram.com',
    tiktok: 'https://tiktok.com',
    youtube: 'https://youtube.com',
  },
}

export type Branch = {
  id: string
  name: string
  area: string
  address: string
  phone: string
  hours: string
  image: string
  map: string
}

export const BRANCHES: Branch[] = [
  {
    id: 'battisputali',
    name: 'Battisputali',
    area: 'Kathmandu',
    address: 'Battisputali Chowk, Kathmandu 44600',
    phone: '+977 980-0000001',
    hours: '11:00 AM – 10:30 PM',
    image: '/images/interior-1.jpg',
    map: 'Battisputali, Kathmandu',
  },
  {
    id: 'sinamangal',
    name: 'Sinamangal',
    area: 'Kathmandu',
    address: 'Sinamangal Junction, near Airport Road',
    phone: '+977 980-0000002',
    hours: '11:00 AM – 11:00 PM',
    image: '/images/interior-2.jpg',
    map: 'Sinamangal, Kathmandu',
  },
  {
    id: 'jhamsikhel',
    name: 'Jhamsikhel',
    area: 'Lalitpur',
    address: 'Jhamsikhel Road, Lalitpur 44700',
    phone: '+977 980-0000003',
    hours: '11:00 AM – 10:30 PM',
    image: '/images/interior-3.jpg',
    map: 'Jhamsikhel, Lalitpur',
  },
  {
    id: 'thamel',
    name: 'Thamel',
    area: 'Kathmandu',
    address: 'Chaksibari Marg, Thamel',
    phone: '+977 980-0000004',
    hours: '12:00 PM – 11:30 PM',
    image: '/images/interior-4.jpg',
    map: 'Thamel, Kathmandu',
  },
  {
    id: 'bhaktapur',
    name: 'Suryabinayak',
    area: 'Bhaktapur',
    address: 'Araniko Highway, Suryabinayak',
    phone: '+977 980-0000005',
    hours: '11:00 AM – 10:00 PM',
    image: '/images/bar.jpg',
    map: 'Suryabinayak, Bhaktapur',
  },
]

export type Category = { id: string; name: string; image: string }

export const CATEGORIES: Category[] = [
  { id: 'sekuwa', name: 'Sekuwa', image: '/images/skewers-grill.jpg' },
  { id: 'jhaneko', name: 'Jhaneko Sets', image: '/images/bbq-platter.jpg' },
  { id: 'momo', name: 'Momo', image: '/images/momo.jpg' },
  { id: 'snacks', name: 'Nepali Snacks', image: '/images/samosa.jpg' },
  { id: 'soups', name: 'Soups & Salads', image: '/images/soup.jpg' },
  { id: 'rice', name: 'Rice & Curries', image: '/images/biryani.jpg' },
  { id: 'beverages', name: 'Beverages', image: '/images/mocktail.jpg' },
  { id: 'desserts', name: 'Desserts', image: '/images/dessert.jpg' },
]

export type MenuItem = {
  id: number
  name: string
  category: string
  price: number
  veg: boolean
  bestseller?: boolean
  spicy?: number
  image?: string
  desc: string
}

export const MENU: MenuItem[] = [
  // Sekuwa
  { id: 1, name: 'Chicken Koila Sekuwa', category: 'sekuwa', price: 495, veg: false, bestseller: true, spicy: 2, image: '/images/skewers-grill.jpg', desc: 'Boneless chicken marinated overnight in timur & mustard oil, flame-kissed over koila.' },
  { id: 2, name: 'Mutton Sekuwa', category: 'sekuwa', price: 695, veg: false, bestseller: true, spicy: 2, image: '/images/grilled-meat.jpg', desc: 'Tender khasi cubes, slow-fired on charcoal with Himalayan spices.' },
  { id: 3, name: 'Pork Sekuwa', category: 'sekuwa', price: 575, veg: false, spicy: 2, image: '/images/ribs.jpg', desc: 'Juicy pork belly skewers, smoky crust, served with chutney.' },
  { id: 4, name: 'Buff Sekuwa', category: 'sekuwa', price: 455, veg: false, spicy: 3, image: '/images/sliced-meat.jpg', desc: 'Classic Kathmandu street-style buff sekuwa, extra jhol-chilli.' },
  { id: 5, name: 'Chicken Seekh Kebab', category: 'sekuwa', price: 525, veg: false, spicy: 1, image: '/images/seekh-skewers.jpg', desc: 'Minced chicken, fresh herbs and green chilli on long skewers.' },
  { id: 6, name: 'Paneer Sekuwa', category: 'sekuwa', price: 445, veg: true, bestseller: true, spicy: 1, image: '/images/tandoori.jpg', desc: 'Cottage cheese, bell pepper & onion, charred in house masala.' },
  { id: 7, name: 'Mushroom Sekuwa', category: 'sekuwa', price: 395, veg: true, spicy: 1, desc: 'Button mushrooms tossed in garlic-timur butter, grilled crisp.' },
  { id: 8, name: 'Chicken Tikka', category: 'sekuwa', price: 545, veg: false, spicy: 2, image: '/images/chicken-tikka.jpg', desc: 'Yoghurt-marinated chicken, kashmiri chilli, smoked over coal.' },

  // Jhaneko sets
  { id: 9, name: 'Chicken Jhaneko Sekuwa Set', category: 'jhaneko', price: 605, veg: false, bestseller: true, spicy: 2, image: '/images/bbq-platter.jpg', desc: 'Sekuwa tempered with hot ghee & jimbu, with bhuja, achar and soup.' },
  { id: 10, name: 'Mutton Jhaneko Sekuwa Set', category: 'jhaneko', price: 755, veg: false, bestseller: true, spicy: 2, image: '/images/table-spread.jpg', desc: 'Our signature mutton set — rice, achar, saag & khasi ko jhol.' },
  { id: 11, name: 'Mutton Jhaneko Sekuwa', category: 'jhaneko', price: 655, veg: false, spicy: 2, image: '/images/steak-plate.jpg', desc: 'Mutton sekuwa finished with a sizzling jhaneko tadka.' },
  { id: 12, name: 'Chicken Jhaneko Sekuwa', category: 'jhaneko', price: 505, veg: false, spicy: 2, desc: 'Chicken sekuwa with a smoky ghee-jimbu tempering.' },
  { id: 13, name: 'Koila Mix Platter', category: 'jhaneko', price: 1495, veg: false, bestseller: true, spicy: 2, image: '/images/grilled-chicken.jpg', desc: 'Chicken, mutton & pork sekuwa for 2–3 people with all sides.' },

  // Momo
  { id: 14, name: 'Chicken Steam Momo', category: 'momo', price: 295, veg: false, bestseller: true, image: '/images/momo.jpg', desc: 'Hand-folded, juicy chicken momo with tomato-sesame achar.' },
  { id: 15, name: 'Buff Jhol Momo', category: 'momo', price: 325, veg: false, spicy: 2, desc: 'Buff momo swimming in tangy, spicy sesame jhol.' },
  { id: 16, name: 'Veg Kothey Momo', category: 'momo', price: 275, veg: true, desc: 'Pan-fried crispy-bottom momo with seasonal veggies.' },
  { id: 17, name: 'Sekuwa Momo', category: 'momo', price: 365, veg: false, spicy: 1, desc: 'Our fusion: momo filled with minced chicken sekuwa.' },

  // Snacks
  { id: 18, name: 'Chicken Choila', category: 'snacks', price: 425, veg: false, spicy: 3, image: '/images/curry-2.jpg', desc: 'Newari-style smoked chicken, mustard oil, garlic & chilli.' },
  { id: 19, name: 'Buff Sukuti Sadeko', category: 'snacks', price: 445, veg: false, spicy: 3, desc: 'Dried buff meat tossed with onion, tomato and timur.' },
  { id: 20, name: 'Aloo Sadeko', category: 'snacks', price: 225, veg: true, spicy: 2, desc: 'Spicy potato salad with roasted sesame and lemon.' },
  { id: 21, name: 'Chicken Wings Koila', category: 'snacks', price: 475, veg: false, spicy: 2, image: '/images/fried-chicken.jpg', desc: 'Charcoal-finished wings with honey-chilli glaze.' },
  { id: 22, name: 'Veg Samosa Chaat', category: 'snacks', price: 245, veg: true, image: '/images/samosa.jpg', desc: 'Crispy samosa, chana, chutneys & sev.' },
  { id: 23, name: 'Kebab Meatballs', category: 'snacks', price: 455, veg: false, image: '/images/meatballs.jpg', desc: 'Char-grilled meatballs with mint-yoghurt dip.' },
  { id: 41, name: 'Koila Sekuwa Burger', category: 'snacks', price: 385, veg: false, bestseller: true, spicy: 1, image: '/images/grilled-chicken.jpg', desc: 'Charcoal-grilled sekuwa patty, melted cheese, timur mayo & crispy slaw in a toasted bun.' },

  // Soups & Salads
  { id: 24, name: 'Chicken Salad', category: 'soups', price: 345, veg: false, image: '/images/salad.jpg', desc: 'Grilled chicken, greens, olives & citrus dressing.' },
  { id: 25, name: 'Chicken Creamy Soup', category: 'soups', price: 315, veg: false, desc: 'Velvety chicken soup with herbs and black pepper.' },
  { id: 26, name: 'Chicken Hot & Sour Soup', category: 'soups', price: 315, veg: false, spicy: 2, desc: 'Tangy, peppery and warming — perfect with sekuwa.' },
  { id: 27, name: 'Khasi Ko Haddi Soup', category: 'soups', price: 265, veg: false, spicy: 1, image: '/images/soup.jpg', desc: 'Slow-boiled mutton bone broth, the Nepali way.' },
  { id: 28, name: 'Garden Fresh Salad', category: 'soups', price: 245, veg: true, desc: 'Cucumber, radish, carrot & timur-lemon dressing.' },

  // Rice & Curries
  { id: 29, name: 'Mutton Thakali Set', category: 'rice', price: 695, veg: false, bestseller: true, image: '/images/curry.jpg', desc: 'Rice, dal, mutton curry, gundruk, saag and achar.' },
  { id: 30, name: 'Chicken Biryani', category: 'rice', price: 525, veg: false, spicy: 1, image: '/images/biryani.jpg', desc: 'Dum-cooked basmati with tender chicken & fried onion.' },
  { id: 31, name: 'Sekuwa Fried Rice', category: 'rice', price: 395, veg: false, image: '/images/fried-rice.jpg', desc: 'Wok-tossed rice with chopped chicken sekuwa.' },
  { id: 32, name: 'Veg Thakali Set', category: 'rice', price: 495, veg: true, desc: 'A complete, homely veg Thakali khana.' },

  // Beverages
  { id: 33, name: 'Lemon Mint Cooler', category: 'beverages', price: 195, veg: true, image: '/images/mocktail.jpg', desc: 'Fresh lime, mint and soda — the perfect sekuwa partner.' },
  { id: 34, name: 'Iced Lemon Tea', category: 'beverages', price: 175, veg: true, image: '/images/iced-drink.jpg', desc: 'House-brewed tea, lemon and a hint of honey.' },
  { id: 35, name: 'Masala Chiya', category: 'beverages', price: 95, veg: true, desc: 'Strong Nepali milk tea with cardamom & ginger.' },
  { id: 36, name: 'Lassi', category: 'beverages', price: 185, veg: true, desc: 'Thick sweet lassi topped with malai.' },

  // Desserts
  { id: 37, name: 'Choco Lava Sundae', category: 'desserts', price: 295, veg: true, image: '/images/dessert.jpg', desc: 'Warm chocolate, vanilla ice-cream and crunch.' },
  { id: 38, name: 'Glazed Donut Trio', category: 'desserts', price: 245, veg: true, image: '/images/donuts.jpg', desc: 'Three soft donuts with assorted glazes.' },
  { id: 39, name: 'Juju Dhau', category: 'desserts', price: 165, veg: true, desc: 'Bhaktapur’s king curd, creamy & sweet.' },
  { id: 40, name: 'Sel Roti & Kheer', category: 'desserts', price: 195, veg: true, desc: 'Festive ring bread with cardamom rice pudding.' },
]

export const OFFERS = [
  { title: 'Rs 200 OFF', sub: 'on orders above Rs 1,500', code: 'KOILA200', tone: 'red' },
  { title: '15% OFF on Takeaway', sub: 'No minimum order', code: 'TAKE15', tone: 'gold' },
  { title: 'Free Haddi Soup', sub: 'with every Jhaneko set', code: 'SOUPLOVE', tone: 'red' },
  { title: 'Party Packs', sub: 'Flat 10% off for 10+ guests', code: 'PARTY10', tone: 'gold' },
  { title: 'Happy Hours', sub: '3–6 PM · 20% off sekuwa', code: 'HAPPY20', tone: 'red' },
] as const

export const TESTIMONIALS = [
  { name: 'Aarav Shrestha', role: 'Food Blogger, Kathmandu', text: 'The smokiness is unreal. You can literally taste the koila. Mutton jhaneko set is now my weekly ritual.', rating: 5 },
  { name: 'Prerana Gurung', role: 'Regular since 2019', text: 'Clean, fast and always consistent. My family celebrates every birthday here — the staff treats us like family.', rating: 5 },
  { name: 'Rohan K.C.', role: 'Google Review', text: 'Best sekuwa in the valley, hands down. The timur achar is addictive and the haddi soup heals the soul.', rating: 5 },
  { name: 'Sneha Thapa', role: 'Corporate Client', text: 'We ordered catering for 200 guests. Hot, on time and everyone asked for the vendor’s name!', rating: 5 },
]

export type Post = {
  slug: string
  title: string
  excerpt: string
  image: string
  date: string
  readTime: string
  tag: string
  body: string[]
}

export const POSTS: Post[] = [
  {
    slug: 'what-makes-koila-sekuwa-different',
    title: 'What Makes Koila Sekuwa Different? The Science of Charcoal',
    excerpt: 'Gas grills cook. Charcoal transforms. Here is why we still fire every skewer over real koila.',
    image: '/images/skewers-grill.jpg',
    date: 'Nov 28, 2026',
    readTime: '5 min read',
    tag: 'Behind the Grill',
    body: [
      'Sekuwa is more than grilled meat — it is a ritual from the hills of eastern Nepal, where families gathered around glowing embers to share skewers seasoned with timur, ginger and garlic.',
      'Real charcoal (koila) burns hotter and drier than gas. That intense radiant heat sears the surface within seconds, locking in juice while fat drips onto the coals and rises back as aromatic smoke. That smoke is the flavour you cannot fake.',
      'At Koila Sekuwa, our grill masters manage three heat zones on every grill — a blazing zone for searing, a medium zone for cooking through and a resting zone that keeps the meat warm without drying it.',
      'Our marinade rests for a minimum of 12 hours. Mustard oil, fresh timur, Himalayan salt and a family spice blend do the slow work, so the fire only has to finish the story.',
    ],
  },
  {
    slug: 'jhaneko-sekuwa-the-tadka-that-sizzles',
    title: 'Jhaneko Sekuwa: The Tadka That Sizzles',
    excerpt: 'Hot ghee, jimbu and a loud sizzle at your table — the story of our most-loved signature.',
    image: '/images/bbq-platter.jpg',
    date: 'Nov 14, 2026',
    readTime: '4 min read',
    tag: 'Signature Dishes',
    body: [
      '“Jhaneko” means tempered. In Nepali kitchens, spices bloomed in hot ghee are poured over dal to wake it up. We do the same with sekuwa.',
      'Jimbu — a Himalayan herb from the onion family — fries in smoking ghee with dried red chilli and fenugreek, and is poured over freshly grilled sekuwa right before serving.',
      'Pair it with bhuja, achar and our khasi ko haddi soup for the complete experience.',
    ],
  },
  {
    slug: 'perfect-pairings-for-sekuwa-night',
    title: '7 Perfect Pairings for Your Next Sekuwa Night',
    excerpt: 'From sadeko to masala chiya — the sides and sips that make sekuwa even better.',
    image: '/images/table-spread.jpg',
    date: 'Oct 30, 2026',
    readTime: '3 min read',
    tag: 'Food Guide',
    body: [
      'Sekuwa loves company. Aloo sadeko brings tang and crunch, while chiura (beaten rice) soaks up every drop of marinade.',
      'Timur ko achar adds a numbing citrus kick, and a cold lemon-mint cooler resets your palate between bites.',
      'Finish with juju dhau — Bhaktapur’s king curd — and you have a meal worth remembering.',
    ],
  },
  {
    slug: 'catering-guide-weddings-and-events',
    title: 'Planning a Party? Our Catering Guide for Weddings & Events',
    excerpt: 'Live sekuwa counters, set menus and how many skewers per guest — all your answers.',
    image: '/images/people-dining.jpg',
    date: 'Oct 12, 2026',
    readTime: '6 min read',
    tag: 'Catering',
    body: [
      'A live koila counter is the heart of any party. Guests love watching skewers sizzle and our grill masters love the applause.',
      'As a rule of thumb, plan 4–5 skewers per adult for a dinner event and 2–3 when sekuwa is one of several mains.',
      'Talk to our catering team at least a week in advance — we handle grills, charcoal, staff and clean-up.',
    ],
  },
  {
    slug: 'meet-our-grill-masters',
    title: 'Meet the Grill Masters Behind the Smoke',
    excerpt: 'Years of practice, scars from the fire and a lot of love — the people who make it happen.',
    image: '/images/chef-1.jpg',
    date: 'Sep 20, 2026',
    readTime: '4 min read',
    tag: 'People',
    body: [
      'Every Koila Sekuwa grill master trains for months before they are trusted with a full grill on a Friday night.',
      'They learn to read embers by colour, to turn skewers by sound and to judge doneness by touch.',
      'Next time you visit, say hello at the grill — they love to talk about fire.',
    ],
  },
  {
    slug: 'momo-meets-sekuwa',
    title: 'Momo Meets Sekuwa: The Fusion You Didn’t Know You Needed',
    excerpt: 'Two Nepali icons in one bite. How our Sekuwa Momo was born.',
    image: '/images/momo.jpg',
    date: 'Sep 02, 2026',
    readTime: '3 min read',
    tag: 'Signature Dishes',
    body: [
      'It started as a staff-meal experiment: leftover chicken sekuwa, minced and folded into momo wrappers.',
      'The smoky filling turned out to be the best thing we had ever steamed. Six months of tweaking later, Sekuwa Momo was on the menu.',
    ],
  },
]

export const GALLERY = [
  { src: '/images/skewers-grill.jpg', cat: 'Food', title: 'Sekuwa on the koila' },
  { src: '/images/interior-1.jpg', cat: 'Ambience', title: 'Battisputali dining hall' },
  { src: '/images/bbq-platter.jpg', cat: 'Food', title: 'Koila mix platter' },
  { src: '/images/chef-1.jpg', cat: 'Kitchen', title: 'Our head grill master' },
  { src: '/images/momo.jpg', cat: 'Food', title: 'Steam momo' },
  { src: '/images/people-dining.jpg', cat: 'Events', title: 'Family celebrations' },
  { src: '/images/interior-2.jpg', cat: 'Ambience', title: 'Evening vibes' },
  { src: '/images/seekh-skewers.jpg', cat: 'Food', title: 'Seekh kebab' },
  { src: '/images/kitchen.jpg', cat: 'Kitchen', title: 'Behind the pass' },
  { src: '/images/mocktail.jpg', cat: 'Food', title: 'Lemon mint cooler' },
  { src: '/images/interior-3.jpg', cat: 'Ambience', title: 'Rooftop seating' },
  { src: '/images/table-spread.jpg', cat: 'Events', title: 'Corporate lunch spread' },
  { src: '/images/grilled-meat.jpg', cat: 'Food', title: 'Mutton sekuwa' },
  { src: '/images/chef-2.jpg', cat: 'Kitchen', title: 'Marination station' },
  { src: '/images/bar.jpg', cat: 'Ambience', title: 'The bar' },
  { src: '/images/dining-top.jpg', cat: 'Events', title: 'Birthday party' },
  { src: '/images/chicken-tikka.jpg', cat: 'Food', title: 'Chicken tikka' },
  { src: '/images/interior-4.jpg', cat: 'Ambience', title: 'Thamel outlet' },
]

export const STATS = [
  { value: 100, suffix: '+', label: 'Food options' },
  { value: 5, suffix: '+', label: 'Branches' },
  { value: 30000, suffix: '+', label: 'Happy customers a month' },
  { value: 15, suffix: '+', label: 'Years of fire' },
]

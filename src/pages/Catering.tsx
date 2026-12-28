import { motion } from 'framer-motion'
import { useSiteStore } from '../lib/siteStore'
import { Building2, Cake, Check, Heart, PartyPopper } from 'lucide-react'
import { PageHero, Reveal, SectionTitle, ease, fadeUp, stagger } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'

const EVENTS = [
  { i: Heart, t: 'Weddings', img: '/images/people-dining.jpg' },
  { i: Building2, t: 'Corporate', img: '/images/table-spread.jpg' },
  { i: Cake, t: 'Birthdays', img: '/images/dining-top.jpg' },
  { i: PartyPopper, t: 'House Parties', img: '/images/bbq-platter.jpg' },
]

const PACKAGES = [
  { n: 'Classic', p: 'Rs 1,250', u: '/ guest', f: ['2 types of sekuwa', 'Aloo sadeko & bhuja', 'Achar & salad', 'Min. 30 guests'] },
  { n: 'Signature', p: 'Rs 1,850', u: '/ guest', f: ['Live koila counter', '4 types of sekuwa', 'Momo station', 'Haddi soup & sides', 'Min. 50 guests'], hot: true },
  { n: 'Grand Feast', p: 'Rs 2,600', u: '/ guest', f: ['2 live counters', 'Full Thakali buffet', 'Desserts & beverages', 'Dedicated event manager', 'Min. 100 guests'] },
]

export default function Catering() {
  const showPrices = useSiteStore().siteSettings.showPrices !== false
  return (
    <>
      <PageHero eyebrow="Catering and Events" title="Bring the Koila" accent="to Your Party" image="/images/people-dining.jpg" />

      <section className="bg-page py-24">
        <div className="container-x">
          <SectionTitle eyebrow="We cater" title="Every Celebration," accent="Fired Up" center text="From intimate house parties to 1,000-guest weddings — live sekuwa counters, trained grill masters and zero hassle." />
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EVENTS.map(({ i: I, t, img }) => (
              <motion.div key={t} variants={fadeUp} className="group relative h-80 overflow-hidden rounded-3xl">
                <img src={img} alt={t} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand/90 via-black/20 to-transparent transition group-hover:from-brand" />
                <div className="absolute bottom-6 left-6 text-white">
                  <I className="h-8 w-8 text-gold" />
                  <p className="mt-2 font-serif text-3xl">{t}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="pattern-dots bg-cream py-24">
        <div className="container-x">
          <SectionTitle eyebrow="Packages" title="Pick Your" accent="Feast" center />
          <div className="mt-14 grid items-center gap-6 lg:grid-cols-3">
            {PACKAGES.map((p, i) => (
              <motion.div
                key={p.n}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.8, ease }}
                whileHover={{ y: -10 }}
                className={`relative rounded-[28px] p-9 ${p.hot ? 'bg-brand text-white shadow-2xl shadow-brand/30 lg:py-14' : 'bg-white shadow-[0_20px_50px_-35px_rgba(0,0,0,0.4)]'}`}
              >
                {p.hot && <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gold px-5 py-1.5 text-sm font-bold text-coal">Most Popular</span>}
                <p className={`text-sm font-bold uppercase tracking-[0.25em] ${p.hot ? 'text-gold' : 'text-brand'}`}>{p.n}</p>
                <p className={`mt-4 font-extrabold ${showPrices ? "text-5xl" : "text-3xl"}`}>{showPrices ? p.p : 'On request'}{showPrices && <span className={`text-base font-medium ${p.hot ? 'text-white/70' : 'text-ink/50'}`}> {p.u}</span>}</p>
                <ul className="mt-8 space-y-3">
                  {p.f.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <span className={`grid h-6 w-6 place-items-center rounded-full ${p.hot ? 'bg-white/20' : 'bg-brand/10 text-brand'}`}><Check className="h-4 w-4" /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="#catering-form" className={`mt-10 block rounded-xl py-4 text-center font-bold transition ${p.hot ? 'bg-white text-brand hover:bg-gold hover:text-coal' : 'bg-coal text-white hover:bg-brand'}`}>Get a quote</a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="catering-form" className="bg-page py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionTitle eyebrow="Enquire" title="Plan Your" accent="Event" text="Share a few details and we’ll send a custom menu and quote within 24 hours." />
            <Reveal delay={0.3}>
              <img src="/images/skewers-grill.jpg" alt="" className="mt-10 hidden aspect-[4/3] w-full rounded-3xl object-cover lg:block" />
            </Reveal>
          </div>
          <Reveal>
            <div className="rounded-[28px] border border-black/5 bg-white p-7 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] md:p-10">
              <EnquiryForm
                submitLabel="Request Quote"
                fields={[
                  { name: 'name', label: 'Full name' },
                  { name: 'phone', label: 'Phone', type: 'tel' },
                  { name: 'event', label: 'Event type', type: 'select', options: ['Wedding', 'Corporate', 'Birthday', 'House party', 'Other'] },
                  { name: 'date', label: 'Event date', type: 'date' },
                  { name: 'guests', label: 'Number of guests', type: 'number' },
                  { name: 'package', label: 'Package', type: 'select', options: PACKAGES.map((p) => p.n).concat('Custom') },
                  { name: 'venue', label: 'Venue / location', full: true },
                  { name: 'notes', label: 'Anything else?', type: 'textarea', required: false },
                ]}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

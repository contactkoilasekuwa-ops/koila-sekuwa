import { motion } from 'framer-motion'
import { BadgeCheck, BarChart3, ChefHat, GraduationCap, Megaphone, Truck } from 'lucide-react'
import { Counter, Embers, PageHero, Reveal, SectionTitle, fadeUp, stagger } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'

const WHY = [
  { i: BadgeCheck, t: 'Proven Brand', d: 'A loved name with loyal guests and strong word-of-mouth.' },
  { i: ChefHat, t: 'Signature Recipes', d: 'Our secret marinades and spice blends supplied centrally.' },
  { i: GraduationCap, t: 'Full Training', d: 'Grill masters, service and management trained by us.' },
  { i: Truck, t: 'Supply Chain', d: 'Consistent meat, charcoal and ingredients delivered to you.' },
  { i: Megaphone, t: 'Marketing Support', d: 'Launch campaigns, social media and brand assets.' },
  { i: BarChart3, t: 'Operations Tech', d: 'POS, inventory and reporting set-up from day one.' },
]

const STEPS = ['Submit enquiry', 'Discovery call', 'Site evaluation', 'Agreement', 'Fit-out & training', 'Grand opening']

export default function Franchise() {
  return (
    <>
      <PageHero eyebrow="Get Franchise" title="Own a Koila," accent="Light Your Fire" image="/images/bar.jpg" />

      <section className="bg-page py-24">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Partner with us" title="Grow With a Brand People" accent="Crave" text="We are expanding across Nepal and looking for passionate partners who share our obsession with authentic, fire-grilled food." />
            <div className="mt-10 grid grid-cols-3 gap-6">
              {[
                { v: 18, s: ' mo', l: 'Avg. payback' },
                { v: 1500, s: ' sqft', l: 'Ideal space' },
                { v: 45, s: ' days', l: 'To launch' },
              ].map((x) => (
                <Reveal key={x.l}>
                  <p className="text-3xl font-extrabold text-brand md:text-4xl"><Counter value={x.v} suffix={x.s} /></p>
                  <p className="mt-1 text-sm text-ink/60">{x.l}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal x={50} y={0} className="relative">
            <img src="/images/interior-4.jpg" alt="" className="aspect-[4/3.4] w-full rounded-[28px] object-cover shadow-2xl" />
            <div className="absolute -bottom-6 -left-6 rounded-2xl bg-gold p-6 shadow-xl">
              <p className="font-round text-4xl font-bold text-coal">5+</p>
              <p className="font-semibold text-coal/80">Outlets & growing</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pattern-dots bg-cream py-24">
        <div className="container-x">
          <SectionTitle eyebrow="Why Koila" title="Everything You Need to" accent="Succeed" center />
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ i: I, t, d }) => (
              <motion.div key={t} variants={fadeUp} whileHover={{ y: -8 }} className="group rounded-3xl bg-white p-8 shadow-[0_20px_50px_-35px_rgba(0,0,0,0.4)]">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand transition group-hover:scale-110 group-hover:bg-brand group-hover:text-white">
                  <I className="h-7 w-7" />
                </span>
                <h3 className="mt-6 text-xl font-bold">{t}</h3>
                <p className="mt-2 text-ink/60">{d}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="grain relative overflow-hidden bg-coal py-24 text-white">
        <Embers density={50} />
        <div className="container-x relative">
          <SectionTitle eyebrow="The process" title="Six Steps to Your" accent="Own Koila" center light />
          <div className="relative mt-16 grid gap-6 md:grid-cols-3 lg:grid-cols-6">
            {STEPS.map((s, i) => (
              <motion.div
                key={s}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.7 }}
                className="relative rounded-3xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur"
              >
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-gold to-brand font-round text-xl font-bold">{i + 1}</span>
                <p className="mt-4 font-semibold">{s}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-page py-24">
        <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionTitle eyebrow="Apply now" title="Start the" accent="Conversation" text="Fill in your details and our franchise team will get back within 2 working days." />
          <Reveal>
            <div className="rounded-[28px] border border-black/5 bg-white p-7 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.35)] md:p-10">
              <EnquiryForm
                submitLabel="Apply for Franchise"
                success="Thank you for your interest! Our franchise team will reach out within 2 working days."
                fields={[
                  { name: 'name', label: 'Full name' },
                  { name: 'phone', label: 'Phone', type: 'tel' },
                  { name: 'email', label: 'Email', type: 'email' },
                  { name: 'city', label: 'Preferred city' },
                  { name: 'investment', label: 'Investment capacity', type: 'select', options: ['Rs 50L – 75L', 'Rs 75L – 1Cr', 'Rs 1Cr+'] },
                  { name: 'space', label: 'Do you own a property?', type: 'select', options: ['Yes, owned', 'Yes, leased', 'Not yet'] },
                  { name: 'about', label: 'Tell us about yourself', type: 'textarea', required: false },
                ]}
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

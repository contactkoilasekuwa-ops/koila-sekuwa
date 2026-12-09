import { motion } from 'framer-motion'
import { useSiteStore } from '../lib/siteStore'
import { PageHero, fadeUp, stagger } from '../components/ui'

export default function HappyMembers() {
  const { happyMembers, locations } = useSiteStore()
  const visible = happyMembers.filter((m) => m.is_visible && m.has_permission)

  return (
    <>
      <PageHero eyebrow="Happy Members" title="Smiles Around" accent="the Fire" image="/images/people-dining.jpg" />
      <section className="bg-page py-24">
        <div className="container-x">
          {visible.length === 0 ? (
            <p className="py-16 text-center text-ink/60">Customer moments coming soon.</p>
          ) : (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {visible.map((m) => {
                const locName = locations.find((l) => l.id === m.location_id)?.name
                return (
                  <motion.figure
                    key={m.id}
                    variants={fadeUp}
                    className="group overflow-hidden rounded-3xl bg-white shadow-[0_20px_50px_-30px_rgba(0,0,0,0.25)]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={m.photo}
                        alt={m.customer_name || 'Koila Sekuwa guest'}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                    {(m.customer_name || m.caption || locName) && (
                      <figcaption className="p-5">
                        {m.customer_name && <p className="font-bold text-coal">{m.customer_name}</p>}
                        {m.caption && <p className="mt-1 text-sm text-ink/70">{m.caption}</p>}
                        {locName && <p className="mt-2 text-xs font-semibold text-brand">{locName}</p>}
                      </figcaption>
                    )}
                  </motion.figure>
                )
              })}
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}

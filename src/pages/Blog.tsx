import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, Clock } from 'lucide-react'
import { useSiteStore } from '../lib/siteStore'
import { PageHero, Reveal, SectionTitle, fadeUp, stagger } from '../components/ui'

export default function Blog() {
  const { articles } = useSiteStore()
  const published = articles.filter((a) => a.status === 'published')
  const feat = published.find((a) => a.is_featured) ?? published[0]
  const rest = published.filter((a) => a.slug !== feat?.slug)
  return (
    <>
      <PageHero eyebrow="Blog" title="Stories From the" accent="Grill" image="/images/grilled-meat.jpg" />
      <section className="bg-page py-24">
        <div className="container-x">
          {feat && (
            <Reveal>
              <Link to={`/blog/${feat.slug}`} className="group grid overflow-hidden rounded-[32px] bg-coal text-white lg:grid-cols-2">
                <div className="relative h-72 overflow-hidden lg:h-full">
                  <img src={feat.cover_image} alt={feat.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute left-5 top-5 rounded-full bg-gold px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-coal">Featured</span>
                </div>
                <div className="flex flex-col justify-center p-8 md:p-14">
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{feat.tag}</p>
                  <h2 className="mt-4 font-serif text-3xl leading-tight md:text-5xl">{feat.title}</h2>
                  <p className="mt-5 text-lg text-white/70">{feat.excerpt}</p>
                  <div className="mt-8 flex items-center gap-6 text-sm text-white/50">
                    <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{feat.published_at}</span>
                    <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{feat.read_time}</span>
                  </div>
                  <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold transition group-hover:bg-white group-hover:text-brand">
                    Read article <ArrowUpRight className="h-5 w-5 transition group-hover:rotate-45" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          <div className="mt-24">
            <SectionTitle eyebrow="Latest" title="More From" accent="Koila" />
          </div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <motion.div key={p.slug} variants={fadeUp}>
                <Link to={`/blog/${p.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                    <img src={p.cover_image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-brand backdrop-blur">{p.tag}</span>
                    <span className="absolute bottom-4 right-4 grid h-12 w-12 translate-y-4 place-items-center rounded-full bg-brand text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="mt-5 flex items-center gap-4 text-sm text-ink/50">
                    <span>{p.published_at}</span>
                    <span className="h-1 w-1 rounded-full bg-ink/30" />
                    <span>{p.read_time}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold leading-snug transition group-hover:text-brand">{p.title}</h3>
                  <p className="mt-2 text-ink/60">{p.excerpt}</p>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </>
  )
}

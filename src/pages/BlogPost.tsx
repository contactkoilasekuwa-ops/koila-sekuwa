import { motion, useScroll } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Clock } from 'lucide-react'
import { useEffect } from 'react'
import { useSiteStore } from '../lib/siteStore'
import { PageHero, Reveal } from '../components/ui'
import NotFound from './NotFound'

export default function BlogPost() {
  const { slug } = useParams()
  const { articles } = useSiteStore()
  const post = articles.find((p) => p.slug === slug && p.status === 'published')
  const { scrollYProgress } = useScroll()
  useEffect(() => {
    if (post?.seo_title) document.title = post.seo_title
  }, [post?.seo_title])
  if (!post) return <NotFound />
  const more = articles.filter((p) => p.slug !== slug && p.status === 'published').slice(0, 3)
  const isHtml = /<[a-z][\s\S]*>/i.test(post.content)
  const paragraphs = post.content.split(/\n\n+/).filter(Boolean)
  return (
    <>
      <PageHero eyebrow={post.tag} title={post.title} image={post.cover_image} />
      <article className="relative bg-page py-20">
        <motion.div style={{ scaleY: scrollYProgress }} className="fixed left-0 top-0 hidden h-screen w-1 origin-top bg-brand lg:block" />
        <div className="container-x max-w-3xl">
          <Reveal className="flex flex-wrap items-center gap-6 text-ink/50">
            <Link to="/blog" className="flex items-center gap-2 font-semibold text-brand"><ArrowLeft className="h-4 w-4" />All posts</Link>
            <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{post.published_at}</span>
            <span className="flex items-center gap-2"><Clock className="h-4 w-4" />{post.read_time}</span>
          </Reveal>
          <Reveal>
            <p className="mt-10 font-serif text-2xl leading-relaxed text-coal">{post.excerpt}</p>
          </Reveal>
          {isHtml ? (
            <div className="mt-6 space-y-4 text-lg leading-[1.9] text-ink/75" dangerouslySetInnerHTML={{ __html: post.content }} />
          ) : (
            paragraphs.map((para, i) => (
              <Reveal key={i}>
                <p className={`mt-6 text-lg leading-[1.9] text-ink/75 ${i === 0 ? 'first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-brand' : ''}`}>
                  {para}
                </p>
              </Reveal>
            ))
          )}
          <Reveal>
            <img src={post.cover_image} alt="" className="mt-12 aspect-video w-full rounded-3xl object-cover" />
          </Reveal>
        </div>
      </article>
      <section className="bg-cream py-20">
        <div className="container-x">
          <h2 className="font-serif text-4xl">Keep reading</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {more.map((p) => (
              <Link key={p.slug} to={`/blog/${p.slug}`} className="group">
                <div className="aspect-[4/3] overflow-hidden rounded-3xl">
                  <img src={p.cover_image} alt={p.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                </div>
                <h3 className="mt-4 text-xl font-bold transition group-hover:text-brand">{p.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

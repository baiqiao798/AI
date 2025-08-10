/**
 * Blog Page
 * -----------------------------------------
 * Blog list page with category filter and cards.
 * Uses stable Pexels image URLs.
 * Removed page-level BackgroundDecor (global background is provided).
 */

import React from 'react'
import Header from '../components/layout/Header'
import FloatingIcon from '../components/FloatingIcon'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { Tag, CalendarDays, Clock, BookOpenText, Rocket, Coins } from 'lucide-react'
import SectionBadge from '../components/SectionBadge'

/**
 * BlogCategory
 * Category union type.
 */
type BlogCategory = 'all' | 'news' | 'guide' | 'tips' | 'update'

/**
 * BlogPost
 * Base post data.
 */
interface BlogPost {
  id: 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6'
  title: string
  excerpt: string
  date: string
  readMins: number
  category: Exclude<BlogCategory, 'all'>
  imageUrl: string
}

/**
 * BlogCard
 * Single blog card.
 */
const BlogCard: React.FC<{
  post: BlogPost
  t: (k: string) => string
  labelMap: Record<Exclude<BlogCategory, 'all'>, string>
}> = ({ post, t, labelMap }) => {
  return (
    <article className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] hover:bg-white/[.06] transition-colors">
      {/* Cover */}
      <a href={`#/blog/${post.id}`} className="relative block aspect-[16/10] overflow-hidden" aria-label={post.title}>
        <img
          src={post.imageUrl}
          alt={post.title}
          loading="lazy"
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {/* Category badge */}
        <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-xs text-white/85 backdrop-blur">
          <Tag className="h-3.5 w-3.5" />
          <span>{labelMap[post.category]}</span>
        </div>
      </a>

      <div className="p-4">
        <h3 className="text-lg font-semibold tracking-tight">{post.title}</h3>
        <p className="mt-2 text-sm text-white/70">{post.excerpt}</p>

        {/* Meta */}
        <div className="mt-4 flex items-center gap-4 text-[13px] text-white/60">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {post.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {post.readMins} {t('blog.meta.minRead')}
          </span>
        </div>

        {/* Action */}
        <div className="mt-4">
          <Button variant="outline" className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10" asChild>
            <a href={`#/blog/${post.id}`}>{t('blog.cta.readMore')}</a>
          </Button>
        </div>
      </div>
    </article>
  )
}

/**
 * BlogPage
 * Page component.
 */
const BlogPage: React.FC = () => {
  const { t } = useTranslation()

  // Category labels for UI
  const categoryLabels: Record<BlogCategory, string> = {
    all: t('blog.filters.all'),
    news: t('blog.filters.news'),
    guide: t('blog.filters.guides'),
    tips: t('blog.filters.tips'),
    update: t('blog.filters.updates'),
  }

  /**
   * Mock posts data (texts from i18n; images from Pexels).
   */
  const posts: BlogPost[] = [
    {
      id: 'p1',
      title: t('blog.posts.p1.title'),
      excerpt: t('blog.posts.p1.excerpt'),
      date: '2025-08-01',
      readMins: 6,
      category: 'news',
      imageUrl:
        'https://images.pexels.com/photos/245032/pexels-photo-245032.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    {
      id: 'p2',
      title: t('blog.posts.p2.title'),
      excerpt: t('blog.posts.p2.excerpt'),
      date: '2025-07-22',
      readMins: 8,
      category: 'guide',
      imageUrl:
        'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    {
      id: 'p3',
      title: t('blog.posts.p3.title'),
      excerpt: t('blog.posts.p3.excerpt'),
      date: '2025-07-10',
      readMins: 5,
      category: 'tips',
      imageUrl:
        'https://images.pexels.com/photos/845434/pexels-photo-845434.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    {
      id: 'p4',
      title: t('blog.posts.p4.title'),
      excerpt: t('blog.posts.p4.excerpt'),
      date: '2025-06-28',
      readMins: 7,
      category: 'update',
      imageUrl:
        'https://images.pexels.com/photos/1318923/pexels-photo-1318923.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    {
      id: 'p5',
      title: t('blog.posts.p5.title'),
      excerpt: t('blog.posts.p5.excerpt'),
      date: '2025-06-16',
      readMins: 4,
      category: 'news',
      imageUrl:
        'https://images.pexels.com/photos/6777020/pexels-photo-6777020.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    {
      id: 'p6',
      title: t('blog.posts.p6.title'),
      excerpt: t('blog.posts.p6.excerpt'),
      date: '2025-05-30',
      readMins: 9,
      category: 'guide',
      imageUrl:
        'https://images.pexels.com/photos/615371/pexels-photo-615371.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
  ]

  /** Active category */
  const [active, setActive] = React.useState<BlogCategory>('all')

  /** Filtered list by category */
  const filtered = React.useMemo(() => {
    if (active === 'all') return posts
    return posts.filter((p) => p.category === active)
  }, [active, posts])

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      {/* Main */}
      <main className="relative">
        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-16">
          <SectionBadge badge={t('blog.badge')} subtitle={t('blog.subtitle')} />

          <div className="grid lg:grid-cols-2 gap-10 items-center mt-5">
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                <span className="block text-white">{t('blog.title.line1')}</span>
                <span className="block text-white">
                  {t('blog.title.prefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                    {t('blog.title.highlight')}
                  </span>
                </span>
              </h1>

              {/* Filters */}
              <div className="mt-7 flex flex-wrap gap-2">
                {(['all', 'news', 'guide', 'tips', 'update'] as BlogCategory[]).map((key) =>
                  key === active ? (
                    <Button
                      key={key}
                      className="h-9 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
                    >
                      {categoryLabels[key]}
                    </Button>
                  ) : (
                    <Button
                      key={key}
                      variant="outline"
                      className="bg-transparent h-9 px-4 rounded-full border-white/20 text-white/85 hover:bg-white/10"
                      onClick={() => setActive(key)}
                    >
                      {categoryLabels[key]}
                    </Button>
                  )
                )}
              </div>
            </div>

            {/* Right side intro and floating icons */}
            <div className="relative">
              <p className="text-white/70 max-w-xl">{t('blog.intro')}</p>
              <div className="absolute inset-x-8 -bottom-1 h-20 blur-2xl bg-emerald-500/20 rounded-full" />
              <FloatingIcon icon={<BookOpenText className="h-5 w-5" />} className="left-0 top-0" duration={7} delay={0.5} />
              <FloatingIcon icon={<Rocket className="h-5 w-5" />} className="right-6 top-6" duration={6} delay={1.1} />
              <FloatingIcon icon={<Coins className="h-5 w-5" />} className="right-12 -bottom-6" duration={7} delay={1.6} />
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p) => (
              <BlogCard
                key={p.id}
                post={p}
                t={t}
                labelMap={{
                  news: categoryLabels.news,
                  guide: categoryLabels.guide,
                  tips: categoryLabels.tips,
                  update: categoryLabels.update,
                }}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default BlogPage

/**
 * Blog Detail Page
 * -----------------------------------------
 * Blog post details page for ids p1~p6. Shows header badge, title, hero image, body, and back actions.
 * Uses Pexels stable image URLs, matching the list page.
 * Removed page-level BackgroundDecor (global background is provided).
 */

import React from 'react'
import { useParams } from 'react-router'
import Header from '../components/layout/Header'
import FloatingIcon from '../components/FloatingIcon'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { CalendarDays, Clock, BookOpenText, Rocket, Coins, ArrowLeft, Link as LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import SectionBadge from '../components/SectionBadge'

/**
 * BlogDetailParams
 * Route params.
 */
interface BlogDetailParams {
  id?: 'p1' | 'p2' | 'p3' | 'p4' | 'p5' | 'p6'
}

/**
 * Meta
 * Per-post metadata for hero section and consistency with list page.
 */
interface Meta {
  date: string
  readMins: number
  category: 'news' | 'guide' | 'tips' | 'update'
  imageUrl: string
}

/**
 * getPostMeta
 * Map id to metadata.
 */
function getPostMeta(id: NonNullable<BlogDetailParams['id']>): Meta {
  const map: Record<NonNullable<BlogDetailParams['id']>, Meta> = {
    p1: {
      date: '2025-08-01',
      readMins: 6,
      category: 'news',
      imageUrl:
        'https://images.pexels.com/photos/245032/pexels-photo-245032.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    p2: {
      date: '2025-07-22',
      readMins: 8,
      category: 'guide',
      imageUrl:
        'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    p3: {
      date: '2025-07-10',
      readMins: 5,
      category: 'tips',
      imageUrl:
        'https://images.pexels.com/photos/845434/pexels-photo-845434.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    p4: {
      date: '2025-06-28',
      readMins: 7,
      category: 'update',
      imageUrl:
        'https://images.pexels.com/photos/1318923/pexels-photo-1318923.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    p5: {
      date: '2025-06-16',
      readMins: 4,
      category: 'news',
      imageUrl:
        'https://images.pexels.com/photos/6777020/pexels-photo-6777020.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
    p6: {
      date: '2025-05-30',
      readMins: 9,
      category: 'guide',
      imageUrl:
        'https://images.pexels.com/photos/615371/pexels-photo-615371.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
    },
  }
  return map[id]
}

/**
 * getI18nKeys
 * Build i18n keys for this id.
 */
function getI18nKeys(id: NonNullable<BlogDetailParams['id']>) {
  return {
    title: `blog.posts.${id}.title`,
    excerpt: `blog.posts.${id}.excerpt`,
    detailBody: `blog.details.${id}.body`,
  }
}

/**
 * BlogDetailPage
 * Page component.
 */
const BlogDetailPage: React.FC = () => {
  const params = useParams() as BlogDetailParams
  const id = params.id || 'p1'
  const { t } = useTranslation()

  // Fallback if id is out of expected union
  const safeId: NonNullable<BlogDetailParams['id']> =
    (['p1', 'p2', 'p3', 'p4', 'p5', 'p6'] as const).includes(id as any) ? (id as any) : 'p1'

  const keys = getI18nKeys(safeId)
  const meta = getPostMeta(safeId)

  // Body paragraphs array
  const body = (t(keys.detailBody, { returnObjects: true }) as unknown as string[]) || []

  /** Copy current page link */
  function onCopyLink() {
    try {
      const url = window.location.href
      navigator.clipboard.writeText(url)
      // success
      // @ts-expect-error - toast types ok
      toast.success(t('blog.toast.copied'))
    } catch {
      // @ts-expect-error - toast types ok
      toast.error('Copy failed')
    }
  }

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      <main className="relative">
        {/* Hero */}
        <section className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-10 lg:pt-16 pb-6">
          <SectionBadge badge={t('blog.badge')} subtitle={t('blog.subtitle')} />

          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
            {t(keys.title)}
          </h1>

          {/* Meta */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-white/70">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" />
              {meta.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {meta.readMins} {t('blog.meta.minRead')}
            </span>

            <div className="ml-auto flex gap-2">
              <Button variant="outline" className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10" asChild>
                <a href="#/blog">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  {t('blog.cta.back')}
                </a>
              </Button>
              <Button
                variant="outline"
                className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                onClick={onCopyLink}
              >
                <LinkIcon className="h-4 w-4" />
                {t('blog.cta.copyLink')}
              </Button>
            </div>
          </div>
        </section>

        {/* Hero image */}
        <section className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-8">
          <figure className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] aspect={[16/9] as unknown as string}">
            <img
              src={meta.imageUrl}
              alt={t(keys.title)}
              loading="lazy"
              className="object-cover w-full h-full"
            />
          </figure>

          {/* Glow and floating icons */}
          <div className="absolute inset-x-12 -bottom-2 h-24 blur-2xl bg-emerald-500/20 rounded-full pointer-events-none" />
          <FloatingIcon icon={<BookOpenText className="h-5 w-5" />} className="left-0 -top-6" duration={7} delay={0.5} />
          <FloatingIcon icon={<Rocket className="h-5 w-5" />} className="right-6 -top-4" duration={6} delay={1.1} />
          <FloatingIcon icon={<Coins className="h-5 w-5" />} className="right-12 -bottom-6" duration={7} delay={1.6} />
        </section>

        {/* Body */}
        <section className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pb-16">
          <p className="text-white/75">{t(keys.excerpt)}</p>

          <div className="mt-6 space-y-5 leading-relaxed text-white/85">
            {Array.isArray(body) &&
              body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
          </div>

          {/* Back button */}
          <div className="mt-10">
            <Button variant="outline" className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10" asChild>
              <a href="#/blog">
                <ArrowLeft className="h-4 w-4 mr-1" />
                {t('blog.cta.back')}
              </a>
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default BlogDetailPage

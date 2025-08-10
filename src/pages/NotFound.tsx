/**
 * NotFound Page
 * -----------------------------------------
 * 404 fallback page: provides actions to go home and contact support.
 * Removed page-level BackgroundDecor (global background is provided).
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, LifeBuoy } from 'lucide-react'
import SectionBadge from '../components/SectionBadge'

/**
 * NotFoundPage
 * Page component.
 */
const NotFoundPage: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16 text-center">
          <div className="flex justify-center">
            <SectionBadge badge="404" subtitle={t('notFound.subtitle')} />
          </div>

          <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight">
            {t('notFound.title')}
          </h1>
          <p className="mt-3 text-white/70">{t('notFound.desc')}</p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              variant="outline"
              className="bg-transparent h-11 px-5 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
              asChild
            >
              <a href="#/">
                <ArrowLeft className="h-4 w-4" />
                {t('notFound.cta.goHome')}
              </a>
            </Button>
            <Button
              className="h-11 px-5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
              asChild
            >
              <a href="#/support">
                <LifeBuoy className="h-4 w-4" />
                {t('notFound.cta.contactSupport')}
              </a>
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default NotFoundPage

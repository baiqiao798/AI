/**
 * Privacy Page
 * -----------------------------------------
 * Privacy Policy page.
 * Removed page-level BackgroundDecor (global background is provided).
 */

import React from 'react'
import Header from '../components/layout/Header'
import { useTranslation } from 'react-i18next'
import SectionBadge from '../components/SectionBadge'

/**
 * PrivacyPage
 * Page component.
 */
const PrivacyPage: React.FC = () => {
  const { t } = useTranslation()
  const sections = (t('legal.privacy.sections', { returnObjects: true }) as unknown as { title: string; body: string }[]) || []

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16">
          <SectionBadge badge={t('legal.badge')} subtitle={t('legal.privacy.updatedAt')} />
          <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold tracking-tight">{t('legal.privacy.title')}</h1>

          <div className="mt-6 space-y-6 text-white/85 leading-relaxed">
            {Array.isArray(sections) &&
              sections.map((s, i) => (
                <section key={i}>
                  <h2 className="text-lg font-semibold text-white">{s.title}</h2>
                  <p className="mt-1">{s.body}</p>
                </section>
              ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default PrivacyPage

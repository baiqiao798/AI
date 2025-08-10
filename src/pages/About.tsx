/**
 * About Page
 * -----------------------------------------
 * "About us" page: inherits the cyber look from the home page.
 * Includes a section badge, big title, intro, feature grid, and stats.
 * Enhanced with a subtle neon watermark to match Home's animated feel.
 * Background is now provided globally in App.tsx.
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { Shield, Rocket, Coins, Users, ArrowRight } from 'lucide-react'
import FloatingIcon from '../components/FloatingIcon'
import SectionBadge from '../components/SectionBadge'
import HeroWatermark from '../components/HeroWatermark'
import StatItem from '../components/common/StatItem'

/**
 * FeatureItemProps
 * Data contract for a feature card.
 */
interface FeatureItemProps {
  icon: React.ReactNode
  title: string
  desc: string
}

/**
 * FeatureItem
 * Single feature item card.
 */
const FeatureItem: React.FC<FeatureItemProps> = ({ icon, title, desc }) => {
  return (
    <div className="group relative rounded-xl border border-white/10 bg-white/[.03] p-4 hover:bg-white/[.06] transition-colors">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-white/70">{desc}</p>

      {/* Soft outline glow */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
        style={{
          boxShadow: '0 0 0 1px rgba(255,255,255,.12), 0 0 24px rgba(16,185,129,.25)',
        }}
      />
    </div>
  )
}

/**
 * AboutPage
 * Page component.
 */
const AboutPage: React.FC = () => {
  const { t } = useTranslation()

  const features = [
    {
      icon: <Shield className="h-5 w-5" />,
      title: t('about.features.security.title'),
      desc: t('about.features.security.desc'),
    },
    {
      icon: <Coins className="h-5 w-5" />,
      title: t('about.features.fairness.title'),
      desc: t('about.features.fairness.desc'),
    },
    {
      icon: <Rocket className="h-5 w-5" />,
      title: t('about.features.speed.title'),
      desc: t('about.features.speed.desc'),
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: t('about.features.community.title'),
      desc: t('about.features.community.desc'),
    },
  ]

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      {/* Main */}
      <main className="relative">
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16">
          {/* Watermark: subtle neon illustration matching Home feel */}
          {/* Positioned to the top-right; low opacity; never blocks interaction */}
          <HeroWatermark
            className="absolute right-[-6%] top-[-10%] w-[760px] max-w-[82vw] opacity-20"
            opacity={0.18}
          />

          <div className="relative z-10 grid lg:grid-cols-2 gap-10 items-start">
            {/* Left: title & intro */}
            <div>
              {/* Badge */}
              <SectionBadge badge={t('about.badge')} subtitle={t('about.subtitle')} />

              {/* Title */}
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                <span className="block text-white">{t('about.title.line1')}</span>
                <span className="block text-white">
                  {t('about.title.prefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                    {t('about.title.highlight')}
                  </span>
                </span>
              </h1>

              {/* Copy */}
              <p className="mt-6 max-w-2xl text-white/70">{t('about.desc.p1')}</p>
              <p className="mt-3 max-w-2xl text-white/70">{t('about.desc.p2')}</p>

              {/* Actions */}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button className="h-11 px-5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2">
                  {t('about.cta.learnMore')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="bg-transparent h-11 px-5 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                  asChild
                >
                  <a href="#/">{t('about.cta.backHome')}</a>
                </Button>
              </div>

              {/* Stats */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4">
                <StatItem value="500K+" label={t('about.stats.players')} />
                <StatItem value="120+" label={t('about.stats.games')} />
                <StatItem value="$30M+" label={t('about.stats.payouts')} />
              </div>
            </div>

            {/* Right: collage + floating icons */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <figure className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] aspect-[4/3]">
                  <img
                    src="https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/1c429267-b978-4866-bcce-2afbb6632ecd.jpg"
                    className="object-cover w-full h-full"
                    loading="lazy"
                    alt=""
                  />
                  <figcaption className="absolute bottom-2 left-2 text-xs text-white/80 bg-black/30 rounded px-2 py-1">
                    {t('about.gallery.secure')}
                  </figcaption>
                </figure>
                <figure className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] aspect-[4/3]">
                  <img
                    src="https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/491c188f-a524-4b77-aa28-0440d6122617.jpg"
                    className="object-cover w-full h-full"
                    loading="lazy"
                    alt=""
                  />
                  <figcaption className="absolute bottom-2 left-2 text-xs text-white/80 bg-black/30 rounded px-2 py-1">
                    {t('about.gallery.fun')}
                  </figcaption>
                </figure>
                <figure className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] aspect-[4/3] col-span-2">
                  <img
                    src="https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/d99ec64d-bbae-497b-9e83-e5d276f291c9.jpg"
                    className="object-cover w-full h-full"
                    loading="lazy"
                    alt=""
                  />
                  <figcaption className="absolute bottom-2 left-2 text-xs text-white/80 bg-black/30 rounded px-2 py-1">
                    {t('about.gallery.transparent')}
                  </figcaption>
                </figure>
              </div>

              {/* Bottom glow */}
              <div className="absolute inset-x-8 -bottom-1 h-20 blur-2xl bg-emerald-500/20 rounded-full" />

              {/* Floating icons */}
              <FloatingIcon icon={<Coins className="h-5 w-5" />} className="-left-6 top-6" duration={7} delay={0.5} />
              <FloatingIcon icon={<Rocket className="h-5 w-5" />} className="right-2 top-10" duration={6} delay={1.2} />
              <FloatingIcon icon={<Shield className="h-5 w-5" />} className="right-10 -bottom-6" duration={7} delay={1.6} />
            </div>
          </div>

          {/* Features grid */}
          <section className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f, i) => (
              <FeatureItem key={i} icon={f.icon} title={f.title} desc={f.desc} />
            ))}
          </section>
        </section>
      </main>
    </div>
  )
}

export default AboutPage

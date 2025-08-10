/**
 * Home Page
 * -----------------------------------------
 * BetX landing page. Includes Header + hero section with neon illustration.
 * Only two bottom floating icons are used near the illustration, as requested.
 * Global background is provided by App.tsx.
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import { ArrowRight, Gamepad2, Shield } from 'lucide-react'
import HeroIllustration from '../components/HeroIllustration'
import { useTranslation } from 'react-i18next'
import SectionBadge from '../components/SectionBadge'
import FloatingIcon from '../components/FloatingIcon'

/**
 * HomePage
 * -----------------------------------------
 * Container: Header + Hero. Only two small round icons at the bottom of the illustration.
 */
const HomePage: React.FC = () => {
  const { t } = useTranslation()

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      {/* Hero */}
      <main className="relative">
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 lg:pt-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Left: title & actions */}
            <div>
              {/* Reusable SectionBadge */}
              <SectionBadge badge={t('home.badge.play')} subtitle={t('home.badge.subtitle')} />

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                <span className="block text-white">{t('home.title.line1')}</span>
                <span className="block text-white">
                  {t('home.title.prefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                    {t('home.title.highlight')}
                  </span>
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-white/70">
                {t('home.desc')}
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap gap-3">
                {/* Primary: Sign Up */}
                <Button className="h-11 px-5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2" asChild>
                  <a href="#/auth/sign-up">
                    {t('auth.signUp')}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
                {/* Secondary: Explore Games (avoid duplicate Sign In button) */}
                <Button
                  variant="outline"
                  className="bg-transparent h-11 px-5 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                  asChild
                >
                  <a href="#/games">
                    {t('home.cta.playGames')}
                    <Gamepad2 className="h-4 w-4 inline-block ml-2" />
                  </a>
                </Button>
              </div>

              {/* Small inline sign-in link */}
              <p className="mt-3 text-sm text-white/70">
                Already have an account?{' '}
                <a className="underline hover:text-white" href="#/auth/sign-in">Sign in</a>
              </p>
            </div>

            {/* Right: illustration */}
            <div className="relative">
              {/* Bottom glow base */}
              <div className="absolute inset-x-8 -bottom-1 h-20 blur-2xl bg-emerald-500/20 rounded-full" />
              {/* Illustration container */}
              <div className="relative mx-auto w-[82%] max-w-[460px]">
                <HeroIllustration />
              </div>

              {/* Bottom floating icons */}
              <FloatingIcon
                icon={<Gamepad2 className="h-5 w-5" />}
                className="left-10 -bottom-2"
                duration={7}
                delay={0.6}
              />
              <FloatingIcon
                icon={<Shield className="h-5 w-5" />}
                className="right-14 -bottom-4"
                duration={6.5}
                delay={1.2}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default HomePage

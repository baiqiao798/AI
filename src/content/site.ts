/**
 * Site content schema and defaults
 * -----------------------------------------
 * Define a central content object for copy, images and CTAs.
 * This is the single source of truth that can be overridden at runtime (localStorage).
 */

export const CONTENT_STORAGE_KEY = 'betx:liveContent'

/**
 * BannerConfig
 * Global top announcement bar configuration.
 */
export interface BannerConfig {
  /** Whether the banner is visible */
  enabled: boolean
  /** Message to display */
  message: string
  /** Visual tone for the banner */
  tone: 'emerald' | 'amber' | 'red'
}

/**
 * HomeHeroContent
 * Typings for Home page hero copy (future extension; not all pages must use it immediately).
 */
export interface HomeHeroContent {
  title: {
    line1: string
    prefix: string
    highlight: string
  }
  desc: string
  cta: {
    primaryLabel: string
    primaryHref: string
    secondaryLabel?: string
    secondaryHref?: string
  }
}

/**
 * SiteContent
 * Root content interface. Extend it gradually for each page/section.
 */
export interface SiteContent {
  /** Global announcement banner */
  banner: BannerConfig

  /** Home hero (demo of page-level copy) */
  home: HomeHeroContent

  /** Extra slots for future pages, e.g., gamesDice, wallet, payments, etc. */
  extras?: Record<string, unknown>
}

/**
 * DEFAULT_CONTENT
 * Safe defaults that match current brand tone. You can override any field via Admin Content page.
 */
export const DEFAULT_CONTENT: SiteContent = {
  banner: {
    enabled: false,
    message: 'Welcome to BetX. All systems operational.',
    tone: 'emerald',
  },
  home: {
    title: {
      line1: 'The Power Of',
      prefix: 'Crypto',
      highlight: 'Gaming',
    },
    desc:
      'Welcome to BetX, the ultimate online gaming platform where every bet you place brings you closer to winning real cryptocurrency!',
    cta: {
      primaryLabel: 'Play Games',
      primaryHref: '#/games',
      secondaryLabel: 'Sign In',
      secondaryHref: '#/auth/sign-in',
    },
  },
  extras: {},
}

/**
 * Header
 * -----------------------------------------
 * Top navigation:
 * - Left: burger (mobile), Logo, Top Games
 * - Center: main nav (Home/About/Games/Support/Blog/Contact)
 * - Right: user menu (Sign In/Up when logged out; Wallet/Support/Sign out when logged in)
 * Note: Language switcher removed — site is English-only.
 */

import React from 'react'
import BrandLogo from '../BrandLogo'
import { Button } from '../../components/ui/button'
import { ChevronDown, Menu, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Toaster } from 'sonner'
import UserMenu from '../UserMenu'

/**
 * NavItem
 * Nav item data.
 */
interface NavItem {
  labelKey: string
  href: string
}

/**
 * normalizeActive
 * Normalize current hash to known menu groups for nav highlighting.
 */
function normalizeActive(
  hash: string
): '#/' | '#/about' | '#/games' | '#/blog' | '#/contact' | '#/support' {
  if (hash.startsWith('#/about')) return '#/about'
  if (hash.startsWith('#/games')) return '#/games'
  if (hash.startsWith('#/blog')) return '#/blog'
  if (hash.startsWith('#/contact')) return '#/contact'
  if (hash.startsWith('#/support')) return '#/support'
  return '#/'
}

/**
 * Header
 * Component
 */
const Header: React.FC = () => {
  const { t } = useTranslation()

  // Hash-based navigation
  const items: NavItem[] = [
    { labelKey: 'header.nav.home', href: '#/' },
    { labelKey: 'header.nav.about', href: '#/about' },
    { labelKey: 'header.nav.games', href: '#/games' },
    { labelKey: 'header.nav.support', href: '#/support' },
    { labelKey: 'header.nav.blog', href: '#/blog' },
    { labelKey: 'header.nav.contact', href: '#/contact' },
  ]

  /** Active highlighting */
  const initialHash = typeof window !== 'undefined' ? (window.location.hash || '#/') : '#/'
  const [active, setActive] = React.useState<
    '#/' | '#/about' | '#/games' | '#/blog' | '#/contact' | '#/support'
  >(normalizeActive(initialHash))

  React.useEffect(() => {
    /** Update on hash change */
    const handler = () => {
      const h = window.location.hash || '#/'
      setActive(normalizeActive(h))
    }
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])

  /** Mobile drawer */
  const [open, setOpen] = React.useState(false)

  /** Lock scroll when drawer is open + Esc to close */
  React.useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false)
      }
      window.addEventListener('keydown', onKeyDown)
      return () => {
        document.body.style.overflow = prev
        window.removeEventListener('keydown', onKeyDown)
      }
    }
  }, [open])

  /** Close drawer and navigate */
  function closeAfterNavigate() {
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Global Toaster */}
      <Toaster richColors position="top-center" />
      {/* Top bar */}
      <div className="backdrop-blur-xl bg-black/20 border-b border-white/10">
        {/* 3-column grid: left cluster / centered nav / right controls */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 grid grid-cols-[1fr_auto_1fr] items-center">
          {/* Left: burger + logo + Top Games (desktop) */}
          <div className="flex items-center gap-3">
            {/* Burger (mobile) */}
            <Button
              variant="outline"
              size="icon"
              className="bg-transparent md:hidden h-9 w-9 border-white/15 text-white/90 hover:bg-white/10 hover:text-white"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>

            <a href="#/" aria-label="BetX Home">
              <BrandLogo />
            </a>

            {/* Top Games (desktop) */}
            <Button
              variant="outline"
              className="bg-transparent hidden md:inline-flex h-9 gap-2 border-white/15 text-white/90 hover:bg-white/10 hover:text-white"
            >
              <span className="text-white/80">{t('header.topGames')}</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          {/* Center: Nav (desktop, perfectly centered by grid) */}
          <nav className="hidden md:flex items-center gap-6 text-sm">
            {items.map((it) => {
              const isActive =
                (it.href === '#/' && active === '#/') ||
                (it.href === '#/about' && active === '#/about') ||
                (it.href === '#/games' && active === '#/games') ||
                (it.href === '#/blog' && active === '#/blog') ||
                (it.href === '#/contact' && active === '#/contact') ||
                (it.href === '#/support' && active === '#/support')
              return (
                <a
                  key={it.labelKey}
                  href={it.href}
                  className={`transition-colors ${isActive ? 'text-white' : 'text-white/70 hover:text-white'}`}
                >
                  {t(it.labelKey)}
                </a>
              )
            })}
          </nav>

          {/* Right: user menu only (English-only site; language switcher removed) */}
          <div className="hidden md:flex items-center justify-end gap-2">
            <UserMenu />
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div
          className="fixed inset-0 z-[60] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Panel */}
          <aside
            className="absolute left-0 top-0 bottom-0 w-[84%] max-w-[360px] bg-[#0a0a12] border-r border-white/10 shadow-2xl
                       translate-x-0 transition-transform duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Head */}
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <a href="#/" aria-label="BetX Home" onClick={closeAfterNavigate}>
                <BrandLogo />
              </a>
              <Button
                variant="outline"
                size="icon"
                className="bg-transparent h-9 w-9 border-white/15 text-white/90 hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Nav list */}
            <nav className="mt-3 px-2">
              <ul className="space-y-1.5">
                {items.map((it) => {
                  const isActive =
                    (it.href === '#/' && active === '#/') ||
                    (it.href === '#/about' && active === '#/about') ||
                    (it.href === '#/games' && active === '#/games') ||
                    (it.href === '#/blog' && active === '#/blog') ||
                    (it.href === '#/contact' && active === '#/contact') ||
                    (it.href === '#/support' && active === '#/support')
                  return (
                    <li key={`d-${it.labelKey}`}>
                      <a
                        href={it.href}
                        onClick={closeAfterNavigate}
                        className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors
                                   ${isActive ? 'bg-white/[.06] text-white' : 'text-white/80 hover:bg-white/[.05] hover:text-white'}`}
                      >
                        <span>{t(it.labelKey)}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.7)]" />
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            {/* Bottom glow */}
            <div className="pointer-events-none absolute inset-x-10 bottom-6 h-24 blur-2xl bg-emerald-500/20 rounded-full" />
          </aside>
        </div>
      )}
    </header>
  )
}

export default Header

/**
 * SearchPanel
 * -----------------------------------------
 * Lightweight global search panel. Provides quick navigation to common routes.
 * No external libs; supports keyboard navigation.
 * Fixed invalid Tailwind class names and removed non-English keywords.
 */

import React from 'react'
import { Button } from './ui/button'
import { Search, ArrowRight, Home, Gamepad2, BookOpenText, Phone, Headset, LogIn, UserPlus, Tags } from 'lucide-react'

/**
 * SearchItem
 * A single search item contract.
 */
interface SearchItem {
  icon: React.ReactNode
  label: string
  href: string
  keywords: string[]
}

/**
 * buildItems
 * Predefined routes with English keywords only.
 * Includes direct links to game categories via cat query.
 */
function buildItems(): SearchItem[] {
  return [
    { icon: <Home className="h-4 w-4" />, label: 'Home', href: '#/', keywords: ['home'] },
    { icon: <Gamepad2 className="h-4 w-4" />, label: 'Games', href: '#/games', keywords: ['games'] },

    // Games categories
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Slots', href: '#/games?cat=slots', keywords: ['slots', 'category'] },
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Dice', href: '#/games?cat=dice', keywords: ['dice', 'category'] },
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Hi-Lo', href: '#/games?cat=hilo', keywords: ['hilo', 'hi-lo', 'category'] },
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Blackjack', href: '#/games?cat=blackjack', keywords: ['blackjack', 'category'] },
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Bingo', href: '#/games?cat=bingo', keywords: ['bingo', 'category'] },
    { icon: <Tags className="h-4 w-4" />, label: 'Games · Roulette', href: '#/games?cat=roulette', keywords: ['roulette', 'category'] },

    { icon: <BookOpenText className="h-4 w-4" />, label: 'Blog', href: '#/blog', keywords: ['blog'] },
    { icon: <Phone className="h-4 w-4" />, label: 'Contact', href: '#/contact', keywords: ['contact'] },
    { icon: <Headset className="h-4 w-4" />, label: 'Support', href: '#/support', keywords: ['support'] },
    { icon: <LogIn className="h-4 w-4" />, label: 'Sign In', href: '#/auth/sign-in', keywords: ['login', 'signin'] },
    { icon: <UserPlus className="h-4 w-4" />, label: 'Sign Up', href: '#/auth/sign-up', keywords: ['register', 'signup'] },
  ]
}

/**
 * SearchPanelProps
 * Control visibility and close callback.
 */
interface SearchPanelProps {
  open: boolean
  onClose: () => void
}

/**
 * SearchPanel
 * The dialog with input and filtered list.
 */
const SearchPanel: React.FC<SearchPanelProps> = ({ open, onClose }) => {
  const [q, setQ] = React.useState('')
  const items = React.useMemo(() => buildItems(), [])

  const list = React.useMemo(() => {
    const v = q.trim().toLowerCase()
    if (!v) return items
    return items.filter((it) => {
      const label = (it.label ?? '').toString().toLowerCase()
      const hasLabel = label.includes(v)
      const hasKeyword =
        Array.isArray(it.keywords) &&
        it.keywords.some((k) => ((k as unknown as string) ?? '').toString().toLowerCase().includes(v))
      return hasLabel || hasKeyword
    })
  }, [q, items])

  const [activeIdx, setActiveIdx] = React.useState(0)

  React.useEffect(() => {
    if (!open) {
      setQ('')
      setActiveIdx(0)
    }
  }, [open])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return
      const key = e.key
      if (key === 'Escape') {
        onClose()
      } else if (key === 'ArrowDown') {
        e.preventDefault()
        setActiveIdx((i) => Math.min(i + 1, Math.max(0, list.length - 1)))
      } else if (key === 'ArrowUp') {
        e.preventDefault()
        setActiveIdx((i) => Math.max(0, i - 1))
      } else if (key === 'Enter') {
        e.preventDefault()
        const it = list[activeIdx]
        if (it) {
          window.location.hash = it.href
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, list, activeIdx, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[15vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative mx-4 w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-white/[.05] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input bar */}
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-white/70" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages…"
            className="h-10 flex-1 bg-transparent outline-none text-sm text-white placeholder-white/40"
          />
          <Button
            variant="outline"
            className="bg-transparent h-8 rounded-full border-white/20 text-white/90 hover:bg-white/10"
            onClick={onClose}
          >
            Close
          </Button>
        </div>

        {/* Result list */}
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {list.length === 0 ? (
            <li className="px-3 py-3 text-sm text-white/70">No results</li>
          ) : (
            list.map((it, i) => (
              <li key={it.href}>
                <button
                  onClick={() => {
                    window.location.hash = it.href
                    onClose()
                  }}
                  className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                    i === activeIdx ? 'bg-white/[.08] text-white' : 'text-white/85 hover:bg-white/[.06]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-300">
                      {it.icon}
                    </span>
                    {it.label}
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-70" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

export default SearchPanel

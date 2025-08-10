/** 
 * Games Page
 * -----------------------------------------
 * Games directory (6 categories): Slots, Dice, Hi-Lo, Blackjack, Bingo, Roulette.
 * - Grid of game cards with subtle neon hover
 * - Dice has a playable Demo modal (pure front-end Math.random demo)
 * - URL param whitelist: cat=slots|dice|hilo|blackjack|bingo|roulette
 * - Uses smart placeholder images to avoid external dependencies
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { Gamepad2, Tag, Play, Eye, Check, X, Trophy, Percent } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import SectionBadge from '../components/SectionBadge'

/**
 * Category
 * Only keep 6 categories.
 */
type Category = 'slots' | 'dice' | 'hilo' | 'blackjack' | 'bingo' | 'roulette'

/**
 * Game
 * Game data contract.
 */
interface Game {
  id: string
  name: string
  category: Category
  rtp: number
  volatility: 'Low' | 'Medium' | 'High'
  image: string
}

/**
 * useQueryCat
 * -----------------------------------------
 * Read ?cat= from hash-router search string with whitelist and length limit.
 */
function useQueryCat(): Category | 'all' {
  const loc = useLocation()
  const sp = React.useMemo(() => new URLSearchParams(loc.search), [loc.search])
  const raw = (sp.get('cat') || '').toLowerCase().trim()
  const v = raw.slice(0, 20) // hard length cap
  const allow: Array<Category> = ['slots', 'dice', 'hilo', 'blackjack', 'bingo', 'roulette']
  return (allow.includes(v as Category) ? (v as Category) : 'all')
}

/**
 * getStaticGames
 * -----------------------------------------
 * Fallback static list. Images use smart placeholder to keep dependencies minimal.
 */
function getStaticGames(t: (k: string) => string): Game[] {
  return [
    { id: 'g-slots', name: 'Neon Slots', category: 'slots', rtp: 96.8, volatility: 'Medium', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/8bb8464d-c992-4195-9567-5df22e1a77fe.jpg' },
    { id: 'g-dice', name: t('diceGame.title') || 'Crypto Dice', category: 'dice', rtp: 99.0, volatility: 'Low', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/8ff9e2af-cd32-4e2a-8c42-0dae87416271.jpg' },
    { id: 'g-hilo', name: 'Hi-Lo Cards', category: 'hilo', rtp: 98.1, volatility: 'Medium', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/217fed21-b9fc-49d6-83d5-34d7135ce39f.jpg' },
    { id: 'g-blackjack', name: 'Blackjack', category: 'blackjack', rtp: 98.5, volatility: 'Medium', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/f93fdd5b-cc22-4d1c-b137-3cb43162a276.jpg' },
    { id: 'g-bingo', name: 'Instant Bingo', category: 'bingo', rtp: 96.0, volatility: 'High', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/19da0f5f-1db2-4f9e-9559-7a267a8280f4.jpg' },
    { id: 'g-roulette', name: 'European Roulette', category: 'roulette', rtp: 97.3, volatility: 'High', image: 'https://pub-cdn.sider.ai/u/U0AWH6AX3WN/web-coder/689845e7119369152aa05e28/resource/f62265cc-8dc4-4766-8f57-596a385b2216.jpg' },
  ]
}

/**
 * volatilityClass
 * Return different color badges by volatility.
 */
function volatilityClass(v: Game['volatility']): string {
  if (v === 'Low') return 'bg-emerald-500/15 text-emerald-300'
  if (v === 'Medium') return 'bg-amber-500/15 text-amber-300'
  return 'bg-rose-500/15 text-rose-300'
}

/**
 * DemoModalProps
 * Simple Dice demo modal props.
 */
interface DemoModalProps {
  open: boolean
  onClose: () => void
  game?: Game | null
}

/**
 * rollDice
 * -----------------------------------------
 * Produce a pseudo roll in 0..99.99 (demo-only).
 */
function rollDice(): number {
  return Math.floor(Math.random() * 10000) / 100
}

/**
 * DemoModal
 * -----------------------------------------
 * Glass card modal for Dice demo.
 * Note: This modal remains for fallback demos, but the primary "Play" action for Dice now navigates to /games/dice.
 */
const DemoModal: React.FC<DemoModalProps> = ({ open, onClose, game }) => {
  const { t } = useTranslation()
  const [targetUnder, setTargetUnder] = React.useState(50)
  const [rolling, setRolling] = React.useState(false)
  const [result, setResult] = React.useState<number | null>(null)
  const [win, setWin] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    if (!open) {
      setResult(null)
      setWin(null)
      setRolling(false)
    }
  }, [open])

  if (!open) return null
  const isDice = game?.category === 'dice'

  async function onRoll() {
    if (!isDice) return
    setRolling(true)
    await new Promise((r) => setTimeout(r, 450))
    const v = rollDice()
    setResult(v)
    setWin(v < targetUnder)
    setRolling(false)
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Dice demo modal"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-white/[.05] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-white/80">
            <Gamepad2 className="h-4 w-4 text-emerald-300" />
            <span>{game?.name || t('diceGame.title')}</span>
          </div>
          <Button variant="outline" className="bg-transparent h-8 rounded-full border-white/20 text-white/90 hover:bg-white/10" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid sm:grid-cols-[1fr_.9fr] gap-5 items-start">
            <div className="rounded-xl border border-white/10 bg-white/[.03] p-4">
              <div className="text-sm text-white/80 flex items-center gap-2">
                <Percent className="h-4 w-4 text-emerald-300" />
                {t('diceGame.winChance') || 'Win Chance'}
              </div>
              <div className="mt-3">
                <input
                  type="range"
                  min={2}
                  max={98}
                  value={targetUnder}
                  onChange={(e) => setTargetUnder(Number(e.target.value))}
                  className="w-full"
                  aria-label="Win chance slider"
                />
                <div className="mt-2 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2 py-1">
                    <Tag className="h-3.5 w-3.5" />
                    {t('diceGame.targetUnder') || 'Roll Under'}: <span className="font-semibold text-white">{targetUnder}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <Button
                  className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
                  disabled={rolling}
                  onClick={onRoll}
                >
                  {rolling ? (t('diceGame.rolling') || 'Rolling…') : (t('diceGame.roll') || 'Roll')}
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[.03] p-4">
              <div className="text-sm text-white/80">Result</div>
              <div className="mt-3 text-4xl font-extrabold tracking-tight">
                {result != null ? result.toFixed(2) : '--'}
              </div>
              <div className="mt-3">
                {win == null ? (
                  <div className="text-white/60 text-sm">Press Roll to play</div>
                ) : win ? (
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-2.5 py-1.5 text-emerald-200">
                    <Check className="h-4 w-4" /> Win
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-2.5 py-1.5 text-rose-200">
                    <X className="h-4 w-4" /> Lose
                  </div>
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 text-[12px] text-white/60">
            Demo only. For experience purposes; results do not represent production settlement.
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * GameCard
 * -----------------------------------------
 * Single game card with cover, category badge and quick actions.
 */
const GameCard: React.FC<{
  game: Game
  onPlay: (g: Game) => void
}> = ({ game, onPlay }) => {
  const playable = game.category === 'dice'

  return (
    <article className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[.03] hover:bg-white/[.06] transition-colors">
      {/* Cover */}
      <div className="relative block aspect-[16/10] overflow-hidden">
        <img src={game.image} className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-[1.03]" alt="" />
        {/* Category badge */}
        <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-xs text-white/85 backdrop-blur">
          <Tag className="h-3.5 w-3.5" />
          <span className="capitalize">{game.category}</span>
        </div>
        {/* Playable badge */}
        {playable && (
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-1 text-xs text-emerald-200 backdrop-blur">
            <Play className="h-3.5 w-3.5" />
            Play
          </div>
        )}
        {/* Hover overlay actions */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-black/50 to-transparent flex items-end p-3">
          <div className="flex gap-2">
            <Button className="h-8 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-1.5" onClick={() => onPlay(game)}>
              <Play className="h-4 w-4" /> Play
            </Button>
            <Button variant="outline" className="bg-transparent h-8 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-1.5">
              <Eye className="h-4 w-4" /> Demo
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="text-lg font-semibold tracking-tight">{game.name}</h3>
        <div className="mt-2 flex items-center gap-2 text-[13px] text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="h-4 w-4" />
            RTP {game.rtp.toFixed(1)}%
          </span>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs ${volatilityClass(game.volatility)}`}>
            {game.volatility}
          </span>
        </div>
      </div>
    </article>
  )
}

/**
 * GamesPage
 * -----------------------------------------
 * Page component.
 */
const GamesPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const cat = useQueryCat()
  const games = React.useMemo(() => getStaticGames(t), [t])

  /** Filter by category if provided */
  const filtered = React.useMemo(() => (cat === 'all' ? games : games.filter((g) => g.category === cat)), [games, cat])

  /** Demo modal state (kept for non-dice showcase if needed) */
  const [open, setOpen] = React.useState(false)
  const [game, setGame] = React.useState<Game | null>(null)

  /** Handle play click */
  function onPlay(g: Game) {
    if (g.category === 'dice') {
      // Navigate to full-feature Dice page
      navigate('/games/dice')
    } else {
      // For other games, keep modal demo or hint "coming soon"
      setGame(g)
      setOpen(true)
    }
  }

  /** Category pills definitions */
  const cats: Array<{ key: 'all' | Category; label: string }> = [
    { key: 'all', label: t('games.filters.all') },
    { key: 'slots', label: t('games.filters.slots') },
    { key: 'dice', label: t('games.filters.dice') },
    { key: 'hilo', label: t('games.filters.hilo') },
    { key: 'blackjack', label: t('games.filters.blackjack') },
    { key: 'bingo', label: t('games.filters.bingo') },
    { key: 'roulette', label: t('games.filters.roulette') },
  ]

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      {/* Main */}
      <main className="relative">
        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-16">
          <SectionBadge badge={t('header.nav.games')} subtitle={t('games.subtitle')} />

          <div className="grid lg:grid-cols-2 gap-10 items-center mt-5">
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                <span className="block text-white">{t('games.title.line1')}</span>
                <span className="block text-white">
                  {t('games.title.prefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                    {t('games.title.highlight')}
                  </span>
                </span>
              </h1>

              {/* Category pills */}
              <div className="mt-7 flex flex-wrap gap-2">
                {cats.map(({ key, label }) => {
                  const active = (cat === 'all' && key === 'all') || (key !== 'all' && cat === key)
                  return active ? (
                    <Button key={key} className="h-9 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold">
                      {label}
                    </Button>
                  ) : (
                    <Button
                      key={key}
                      variant="outline"
                      className="bg-transparent h-9 px-4 rounded-full border-white/20 text-white/85 hover:bg-white/10"
                      onClick={() => navigate(key === 'all' ? '/games' : `/games?cat=${key}`)}
                    >
                      {label}
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Right side small blurb */}
            <div className="relative">
              <p className="text-white/70 max-w-xl">{t('games.searchPlaceholder')}</p>
              <div className="absolute inset-x-8 -bottom-1 h-20 blur-2xl bg-emerald-500/20 rounded-full" />
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
          {/* Counter */}
          <div className="mb-4 text-sm text-white/70">
            Showing <span className="text-white">{filtered.length}</span> of <span className="text-white">{games.length}</span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((g) => (
              <GameCard key={g.id} game={g} onPlay={onPlay} />
            ))}
          </div>
        </section>
      </main>

      {/* Optional demo modal for non-dice items */}
      <DemoModal open={open} onClose={() => setOpen(false)} game={game} />
    </div>
  )
}

export default GamesPage

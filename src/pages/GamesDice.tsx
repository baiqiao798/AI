/**
 * GamesDice Page — Player-focused minimal flow (EN)
 * -------------------------------------------------
 * Keep only: Balance, Bet amount, GT/LT selector with threshold (2–12),
 * Win chance, Multiplier (x), Odds (1:N), 3D double-dice roll (2–3s), settlement.
 * Responsive sizing: limit canvas width on small screens and adapt height.
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import Dice3D, { Dice3DHandle } from '../components/games/Dice3D'
import { Coins, Plus, Minus, Dice5 } from 'lucide-react'

/**
 * CompareType — greater than / less than
 */
type CompareType = 'gt' | 'lt'

/**
 * Two-dice sum distribution counts for 2..12
 * 2..12 => [1,2,3,4,5,6,5,4,3,2,1]
 */
const SUM_COUNTS: Record<number, number> = {
  2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1,
}

/**
 * round2 — keep 2 decimals
 */
function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * getWinCombos — by threshold and compare type
 */
function getWinCombos(threshold: number, cmp: CompareType): number {
  let total = 0
  if (cmp === 'gt') {
    for (let s = threshold + 1; s <= 12; s++) total += SUM_COUNTS[s]
  } else {
    for (let s = 2; s < threshold; s++) total += SUM_COUNTS[s]
  }
  return total
}

/**
 * secureDie — crypto-strong single die (1-6)
 */
function secureDie(): number {
  const arr = new Uint32Array(1)
  crypto.getRandomValues(arr)
  return (arr[0] % 6) + 1
}

/**
 * Small muted label
 */
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-xs text-white/60">{children}</span>
)

/**
 * useDiceHeight — responsive canvas height for better visual balance
 * - Very small: 220
 * - Small: 260
 * - Medium: 300
 * - Large+: 360
 */
function useDiceHeight(): number {
  const getH = () => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1280
    if (w < 380) return 220
    if (w < 640) return 260
    if (w < 1024) return 300
    return 360
  }
  const [h, setH] = React.useState<number>(getH())
  React.useEffect(() => {
    const onResize = () => setH(getH())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return h
}

/**
 * GamesDicePage — minimal player UX (EN only)
 */
const GamesDicePage: React.FC = () => {
  // Balance
  const [balance, setBalance] = React.useState<number>(1000)
  // Bet
  const [bet, setBet] = React.useState<number>(10)
  // Compare + threshold
  const [cmp, setCmp] = React.useState<CompareType>('gt')
  const [threshold, setThreshold] = React.useState<number>(7)
  // Rolling lock
  const [rolling, setRolling] = React.useState<boolean>(false)
  // Last result
  const [last, setLast] = React.useState<{ d1: number; d2: number; sum: number; win: boolean } | null>(null)

  // Calculations (house edge ~2%)
  const winCombos = React.useMemo(() => getWinCombos(threshold, cmp), [threshold, cmp])
  const winRate = React.useMemo(() => (winCombos / 36) * 100, [winCombos])
  const multiplier = React.useMemo(() => round2((36 / Math.max(1, winCombos)) * 0.98), [winCombos])
  const oddsN = React.useMemo(() => round2(36 / Math.max(1, winCombos)), [winCombos]) // 1 : N

  // 3D ref
  const diceRef = React.useRef<Dice3DHandle>(null)
  // Responsive canvas height
  const diceHeight = useDiceHeight()

  /**
   * Roll once:
   * - Guard balance and bet
   * - Generate two dice results
   * - Animate 2.1–2.6s
   * - Settle Win/Lose against player choice
   */
  const onRoll = React.useCallback(async () => {
    if (rolling) return
    const cleanBet = Math.max(1, Math.min(1000000, Math.floor(bet)))
    if (cleanBet > balance) {
      alert('Insufficient balance')
      return
    }

    setRolling(true)
    try {
      const d1 = secureDie()
      const d2 = secureDie()
      const sum = d1 + d2
      const dur = 2100 + Math.floor(Math.random() * 500)
      await diceRef.current?.roll(d1, d2, dur)

      const win = cmp === 'gt' ? sum > threshold : sum < threshold
      const profit = win ? round2(cleanBet * (multiplier - 1)) : -cleanBet
      setBalance((b) => round2(b + profit))
      setLast({ d1, d2, sum, win })
    } finally {
      setRolling(false)
    }
  }, [rolling, bet, balance, cmp, threshold, multiplier])

  // Bet step control
  const stepBet = (delta: number) =>
    setBet((v) => Math.max(1, Math.min(1000000, Math.floor(v + delta))))

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-8 pb-16">
          {/* Layout: controls left, dice right; right column slightly narrower */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_.7fr] gap-6 items-start">
            {/* Left column — Controls */}
            <div className="space-y-5">
              {/* Balance card */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
                <div className="p-5 sm:p-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                      <Coins className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="text-sm text-white/70">Balance</div>
                      <div className="text-2xl font-semibold text-white mt-0.5">
                        {balance.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                      onClick={() => setBalance((b) => round2(b + 50))}
                    >
                      +50
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                      onClick={() => setBalance((b) => round2(b + 200))}
                    >
                      +200
                    </Button>
                  </div>
                </div>
              </div>

              {/* Bet amount */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
                <div className="text-sm text-white/70">Bet Amount</div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="inline-flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="bg-transparent h-10 w-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                      onClick={() => stepBet(-10)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={bet}
                      onChange={(e) => setBet(Number(e.target.value || 0))}
                      className="h-11 w-40 rounded-lg bg-white/[.06] border border-white/10 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400/40"
                    />
                    <Button
                      variant="outline"
                      className="bg-transparent h-10 w-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                      onClick={() => stepBet(10)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Threshold + GT/LT */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm text-white/70">Point Threshold</div>
                  <div className="flex gap-2">
                    <Button
                      className={`h-9 rounded-full font-semibold ${
                        cmp === 'gt'
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-black'
                          : 'bg-white/10 hover:bg-white/20 text-white/90'
                      }`}
                      onClick={() => setCmp('gt')}
                    >
                      Greater Than
                    </Button>
                    <Button
                      variant="outline"
                      className={`bg-transparent h-9 rounded-full border-white/20 hover:bg-white/10 ${
                        cmp === 'lt' ? 'text-white' : 'text-white/90'
                      }`}
                      onClick={() => setCmp('lt')}
                    >
                      Less Than
                    </Button>
                  </div>
                </div>

                <div className="mt-3">
                  <input
                    type="range"
                    min={2}
                    max={12}
                    value={threshold}
                    aria-label="point threshold"
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2 py-0.5">
                      <Dice5 className="h-3.5 w-3.5" />
                      Threshold: <span className="font-semibold text-white">{threshold}</span>
                    </span>
                    <div className="text-white/70 flex items-center gap-4">
                      <span>
                        Win Chance: <span className="text-white">{round2(winRate)}%</span>
                      </span>
                      <span>
                        Multiplier: <span className="text-white">{multiplier}x</span>
                      </span>
                      <span>
                        Odds: <span className="text-white">1 : {oddsN}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Button
                    className="h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    disabled={rolling || bet < 1}
                    onClick={onRoll}
                  >
                    <Dice5 className="h-4 w-4" />
                    {rolling ? 'Rolling…' : 'Roll Dice'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Right column — 3D dice + compact result */}
            <div className="space-y-5">
              <div className="relative">
                {/* Limit width on small screens for better proportion */}
                <Dice3D
                  ref={diceRef}
                  height={diceHeight}
                  className="w-full max-w-[520px] lg:max-w-none mx-auto"
                />
                {/* Result pill (only when has result and not rolling) */}
                {last && !rolling && (
                  <div className="pointer-events-none absolute inset-0 flex items-end justify-center p-4">
                    <div className="inline-flex items-center gap-3 rounded-full bg-black/50 px-4 py-2 backdrop-blur text-sm">
                      <span className="text-white/80">Roll:</span>
                      <span className="font-semibold text-white">
                        {last.d1} + {last.d2} = {last.sum}
                      </span>
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                          last.win
                            ? 'bg-emerald-500/20 text-emerald-200'
                            : 'bg-rose-500/20 text-rose-200'
                        }`}
                      >
                        {last.win ? 'Win' : 'Lose'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Play again only — remove extra descriptions to keep the flow minimal */}
              <div className="flex gap-2">
                <Button
                  className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
                  onClick={onRoll}
                  disabled={rolling}
                >
                  Play Again
                </Button>
                <div className="flex-1 text-right">
                  <Label></Label>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default GamesDicePage

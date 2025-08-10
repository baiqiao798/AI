/**
 * Wallet Page
 * -----------------------------------------
 * Post-login wallet page (assets overview, balances, recent activities).
 * Prefers server API for persisted balances + ledger with unified utils.
 * Note: Developer-view texts have been removed from UI.
 */

import React from 'react'
import Header from '../components/layout/Header'
import SectionBadge from '../components/SectionBadge'
import { Button } from '../components/ui/button'
import {
  Wallet as WalletIcon,
  Upload,
  Download,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import * as api from '../api/client'
import type { WalletRecentEntry } from '../api/types'
import { detectServerMode } from '../utils/apiMode'
import { setSupportPrefill } from '../utils/supportPrefill'
import { getSession, type Session } from '../utils/session'

/**
 * Asset
 * A single asset entry.
 */
interface Asset {
  code: 'USDT' | 'USDC' | 'BTC' | 'ETH'
  balance: number
}

/**
 * TxItem
 * A transaction record (demo fallback).
 */
interface TxItem {
  id: string | number
  type: 'deposit' | 'withdraw'
  asset: Asset['code']
  amount: number
  status: 'completed' | 'pending'
  at: number | string
}

/** Static price mapping for demo valuation. */
const PRICE_MAP: Record<Asset['code'], number> = {
  USDT: 1,
  USDC: 1,
  BTC: 62000,
  ETH: 3200,
}

/** USD money format with 2 decimals. */
function formatMoney(n: number): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** formatTime: Simple timestamp formatting. */
function formatTime(ts: number | string): string {
  const d = new Date(typeof ts === 'number' ? ts : Date.parse(ts))
  return d.toLocaleString()
}

/** GateCard: Shown when not logged in. */
const GateCard: React.FC = () => {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[.03] p-6 text-center">
      <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
        <WalletIcon className="h-6 w-6" />
      </div>
      <div className="text-lg font-semibold">{t('wallet.gate.title')}</div>
      <p className="mt-1 text-sm text-white/70">{t('wallet.gate.desc')}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button className="h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold" asChild>
          <a href="#/auth/sign-in">{t('auth.signIn')}</a>
        </Button>
        <Button variant="outline" className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10" asChild>
          <a href="#/auth/sign-up">{t('auth.signUp')}</a>
        </Button>
      </div>
    </div>
  )
}

/** StatCard: Top statistic card. */
const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
      <div className="p-5 sm:p-6 flex items-center gap-4">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
          {icon}
        </div>
        <div>
          <div className="text-sm text-white/70">{title}</div>
          <div className="text-2xl font-semibold text-white mt-0.5">{value}</div>
        </div>
      </div>
    </div>
  )
}

/** AssetRow: One asset row. */
const AssetRow: React.FC<{ a: Asset }> = ({ a }) => {
  const usd = a.balance * PRICE_MAP[a.code]
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.02] px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
          <Coins className="h-4 w-4" />
        </span>
        <div>
          <div className="text-white font-medium">{a.code}</div>
          <div className="text-[12px] text-white/60">≈ ${formatMoney(usd)}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-white">{a.balance} {a.code}</div>
        <div className="text-[12px] text-white/60">Price: ${PRICE_MAP[a.code].toLocaleString()}</div>
      </div>
    </div>
  )
}

/** TxRow: One transaction row (maps server "recent" to UI). */
const TxRow: React.FC<{ tx: TxItem }> = ({ tx }) => {
  const isDep = tx.type === 'deposit'
  const Icon = isDep ? ArrowDownRight : ArrowUpRight
  const statusIcon = <CheckCircle2 className="h-4 w-4 text-emerald-300" />
  const sign = isDep ? '+' : '-'
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[.02] px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80">
          <Icon className="h-4 w-4" />
        </span>
        <div>
          <div className="text-white font-medium">{isDep ? 'Deposit' : 'Withdrawal'} · {tx.asset}</div>
          <div className="text-[12px] text-white/60">{formatTime(tx.at)}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-white">{sign}{tx.amount} {tx.asset}</div>
        <div className="mt-0.5 inline-flex items-center gap-1 text-[12px]">
          {statusIcon}
          <span className="text-emerald-300">Completed</span>
        </div>
      </div>
    </div>
  )
}

/** getInitialAssets: Demo assets list. */
function getInitialAssets(): Asset[] {
  return [
    { code: 'USDT', balance: 320.5 },
    { code: 'USDC', balance: 0 },
    { code: 'BTC', balance: 0.0052 },
    { code: 'ETH', balance: 0.18 },
  ]
}

/** getSampleTxs: Demo transactions (fallback). */
function getSampleTxs(): TxItem[] {
  const now = Date.now()
  return [
    { id: 'tx_001', type: 'deposit', asset: 'USDT', amount: 200, status: 'completed', at: now - 1000 * 60 * 60 * 26 },
    { id: 'tx_002', type: 'withdraw', asset: 'ETH', amount: 0.05, status: 'completed', at: now - 1000 * 60 * 60 * 70 },
    { id: 'tx_003', type: 'deposit', asset: 'BTC', amount: 0.003, status: 'pending', at: now - 1000 * 60 * 30 },
  ]
}

/**
 * WalletPage
 * Main wallet page with server-preferred data using unified utils.
 */
const WalletPage: React.FC = () => {
  const { t } = useTranslation()
  // Session
  const [session, setSession] = React.useState<Session | null>(() => getSession())

  // Server mode detection
  const [serverMode, setServerMode] = React.useState(false)
  const [loadingServer, setLoadingServer] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      const on = await detectServerMode()
      if (!cancelled) {
        setServerMode(on)
        setLoadingServer(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  // Keep session in sync with events
  React.useEffect(() => {
    const onCustom = () => setSession(getSession())
    window.addEventListener('betx:session-changed', onCustom as EventListener)
    const onStorage = (e: StorageEvent) => { if (e.key === 'betx:session') setSession(getSession()) }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('betx:session-changed', onCustom as EventListener)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const loggedIn = !!session

  // Assets and recent
  const [assets, setAssets] = React.useState<Asset[]>(() => getInitialAssets())
  const [recent, setRecent] = React.useState<TxItem[]>(() => getSampleTxs())
  const [totalUsd, setTotalUsd] = React.useState<number>(() =>
    getInitialAssets().reduce((sum, a) => sum + a.balance * PRICE_MAP[a.code], 0)
  )
  const [loading, setLoading] = React.useState(false)

  /** map server summary to UI assets/recent */
  function applySummary(sum: Awaited<ReturnType<typeof api.getWalletSummary>>) {
    const as: Asset[] = sum.assets.map((x) => ({ code: x.asset as Asset['code'], balance: x.balance }))
    setAssets(as)
    setTotalUsd(sum.totalUsd)
    if (Array.isArray(sum.recent) && sum.recent.length > 0) {
      const r = sum.recent
        .filter((e: WalletRecentEntry) => e.type === 'deposit' || e.type === 'withdraw')
        .map((e) => ({
          id: e.id,
          type: e.type,
          asset: e.asset as Asset['code'],
          amount: e.amount,
          status: 'completed' as const,
          at: e.at,
        }))
      setRecent(r)
    }
  }

  /** load from server when serverMode on */
  async function refresh() {
    if (!serverMode) return
    setLoading(true)
    try {
      const sum = await api.getWalletSummary()
      applySummary(sum)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    if (serverMode) { void refresh() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverMode])

  // English funding templates
  const depositTpl = [
    '[Deposit Request]',
    'Asset/Network: USDT-TRC20',
    'Amount (approx): 300 USDT',
    'Note: Please provide a dedicated address and its validity. I understand minimum amounts and network fees.',
  ].join('\n')

  const withdrawTpl = [
    '[Withdrawal Request]',
    'Asset/Network: USDT-ERC20',
    'Amount: 300 USDT',
    'Recipient Address: 0x...',
    'Memo/Tag (if applicable): N/A',
    'Security: 2FA is enabled. I understand standard risk checks and processing time.',
  ].join('\n')

  // Confirm + API + toast + redirect to Support
  async function handleDeposit() {
    const ok = window.confirm(t('wallet.confirm.deposit'))
    if (!ok) return
    if (serverMode) {
      try {
        await api.requestDeposit({ asset: 'USDT', amount: 300 })
        await refresh()
      } catch {}
    }
    toast.message(t('wallet.toast.prefill'))
    setSupportPrefill(depositTpl, false)
  }
  async function handleWithdraw() {
    const ok = window.confirm(t('wallet.confirm.withdraw'))
    if (!ok) return
    if (serverMode) {
      try {
        await api.requestWithdraw({ asset: 'USDT', amount: 100, toAddress: 'demo-address' })
        await refresh()
      } catch {}
    }
    toast.message(t('wallet.toast.prefill'))
    setSupportPrefill(withdrawTpl, false)
  }

  if (!loggedIn) {
    return (
      <div className="relative min-h-screen text-white">
        <Header />
        <main className="relative">
          <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16">
            <SectionBadge badge={t('wallet.badge')} subtitle={t('wallet.subtitle')} />
            <div className="mt-6">
              <GateCard />
            </div>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16">
          <SectionBadge badge={t('wallet.badge')} subtitle={t('wallet.subtitle2')} />

          {/* Stats and Quick actions */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.1fr_.9fr] gap-6 items-start">
            {/* Left: stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard title={t('wallet.stats.total')} value={`$ ${formatMoney(totalUsd)}`} icon={<WalletIcon className="h-6 w-6" />} />
              <StatCard title={t('wallet.stats.supported')} value={`${assets.length} ${t('wallet.stats.assetsUnit')}`} icon={<Coins className="h-6 w-6" />} />
            </div>

            {/* Right: quick actions */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-white/70">{t('wallet.quick.title')}</div>
                  {/* Developer-view status text removed */}
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button
                    className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    onClick={handleDeposit}
                  >
                    <Upload className="h-4 w-4" />
                    {t('wallet.quick.deposit')}
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                    onClick={handleWithdraw}
                  >
                    <Download className="h-4 w-4" />
                    {t('wallet.quick.withdraw')}
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                    onClick={() => { void refresh() }}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                  </Button>
                </div>
                <p className="mt-3 text-[12px] text-white/60">
                  {t('wallet.quick.note')}
                </p>
              </div>
            </div>
          </div>

          {/* Assets and Activity */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.1fr_.9fr] gap-6 items-start">
            {/* Assets list */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
              <div className="p-5 sm:p-6">
                <div className="mb-3 text-white font-semibold">{t('wallet.assets.title')}</div>
                <div className="space-y-3">
                  {assets.map((a) => (
                    <AssetRow key={a.code} a={a} />
                  ))}
                </div>
              </div>
            </div>

            {/* Recent activity */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-white font-semibold">{t('wallet.recent.title')}</div>
                  {loading && (
                    <div className="text-[12px] text-white/60 inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" /> Loading…
                    </div>
                  )}
                </div>

                {/* List or empty */}
                {recent.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-white/[.02] p-6 text-center text-sm text-white/70">
                    {t('wallet.recent.empty')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recent.map((titem) => (
                      <TxRow key={titem.id} tx={titem} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom CTAs */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
              onClick={handleDeposit}
            >
              {t('wallet.cta.deposit')}
            </Button>
            <Button
              variant="outline"
              className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
              onClick={handleWithdraw}
            >
              {t('wallet.cta.withdraw')}
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default WalletPage

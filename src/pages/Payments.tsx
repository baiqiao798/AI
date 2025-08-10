/**
 * Payments Page
 * -----------------------------------------
 * Deposit/Withdraw via Online Support only (signed-in users only).
 * Server mode:
 *  - Create an application via backend (writes ledger),
 *  - Build or read an order number (display id),
 *  - Show toast with the order number,
 *  - Insert "Order No ..." as the second line of Support prefill,
 *  - Navigate to Support.
 * Local mode:
 *  - Keep existing local prefill and navigation.
 * Note: Developer-view texts are removed from UI.
 */

import React from 'react'
import Header from '../components/layout/Header'
import SectionBadge from '../components/SectionBadge'
import { Button } from '../components/ui/button'
import { ArrowRight, ShieldCheck, Wallet, Upload, Download, Clock, Info, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import * as api from '../api/client'
import { detectServerMode } from '../utils/apiMode'
import { setSupportPrefill, setSupportPrefillWithOrder } from '../utils/supportPrefill'
import { getSession, type Session } from '../utils/session'

/**
 * makeDisplayId
 * Build a display order id from a numeric id: PREFIX-YYYYMMDD-00001
 */
function makeDisplayId(prefix: 'DEPOSIT' | 'WITHDRAW', id: number): string {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const seq = String(Math.max(0, Math.floor(id))).padStart(5, '0')
  return `${prefix}-${yyyy}${mm}${dd}-${seq}`
}

/**
 * StepCardProps
 * Props for a small steps card.
 */
interface StepCardProps {
  title: string
  subtitle: string
  icon: React.ReactNode
  steps: Array<{ label: string; tip?: string }>
  cta: { label: string; onClick: () => void }
}

/**
 * StepCard
 * Small card showing a process with steps and CTA.
 */
const StepCard: React.FC<StepCardProps> = ({ title, subtitle, icon, steps, cta }) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
      <div className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
            {icon}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            <p className="text-xs text-white/65">{subtitle}</p>
          </div>
        </div>

        <ol className="mt-3 space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-[2px] inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/10 text-[11px] text-white/80">
                {i + 1}
              </span>
              <div>
                <div className="text-sm text-white">{s.label}</div>
                {s.tip && <div className="text-[11px] text-white/60 mt-0.5">{s.tip}</div>}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5">
          <Button
            className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2 shadow-none"
            onClick={cta.onClick}
          >
            {cta.label}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * GateCard
 * Sign-in required gate card.
 */
const GateCard: React.FC = () => {
  const { t } = useTranslation()
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[.03] p-6 text-center">
      <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
        <Lock className="h-6 w-6" />
      </div>
      <div className="text-lg font-semibold">{t('payments.gate.title')}</div>
      <p className="mt-1 text-sm text-white/70">
        {t('payments.gate.desc')}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button
          className="h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
          asChild
        >
          <a href="#/auth/sign-in">{t('auth.signIn')}</a>
        </Button>
        <Button
          variant="outline"
          className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10"
          asChild
        >
          <a href="#/auth/sign-up">{t('auth.signUp')}</a>
        </Button>
      </div>
    </div>
  )
}

/**
 * PaymentsPage
 * Guide page for deposit/withdraw via Support. Only visible after login.
 * Server mode tries to create a request and uses the display order id from server if present,
 * otherwise falls back to a locally-built display id from numeric id.
 */
const PaymentsPage: React.FC = () => {
  const { t } = useTranslation()
  // Session
  const [session, setSession] = React.useState<Session | null>(() => getSession())

  // Server-mode detection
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

  React.useEffect(() => {
    /** Sync session across tabs and custom events */
    const onCustom = () => setSession(getSession())
    window.addEventListener('betx:session-changed', onCustom as EventListener)
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'betx:session') setSession(getSession())
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('betx:session-changed', onCustom as EventListener)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  // English templates (base text; order line will be inserted as line 2 in server mode)
  const depositTplBase =
    [
      '[Deposit Request]',
      'Asset/Network: USDT-TRC20',
      'Amount (approx): 300 USDT',
      'Note: Please provide a dedicated address and its validity. I understand minimum amounts and network fees.',
    ].join('\n')

  const withdrawTplBase =
    [
      '[Withdrawal Request]',
      'Asset/Network: USDT-ERC20',
      'Amount: 300 USDT',
      'Recipient Address: 0x...',
      'Memo/Tag (if applicable): N/A',
      'Security: 2FA is enabled. I understand standard risk checks and processing time.',
    ].join('\n')

  const supported = [
    { code: 'USDT', chain: 'TRC20 / ERC20' },
    { code: 'USDC', chain: 'ERC20' },
    { code: 'BTC', chain: 'Bitcoin' },
    { code: 'ETH', chain: 'Ethereum' },
  ]

  const loggedIn = !!session

  /**
   * confirmDeposit
   * Confirm action, create application in server mode, toast order, prefill and navigate.
   */
  async function confirmDeposit() {
    const ok = window.confirm(t('payments.confirm.deposit'))
    if (!ok) return

    // Default prefill (local mode or failure fallback)
    let prefill = depositTplBase

    if (serverMode && loggedIn) {
      try {
        const resp: any = await api.requestDeposit({ asset: 'USDT', amount: 300 })
        const displayId =
          typeof resp?.displayId === 'string'
            ? resp.displayId
            : makeDisplayId('DEPOSIT', typeof resp?.id === 'number' ? resp.id : Date.now())
        toast.message(t('payments.toast.order', { id: displayId }))
        const orderLine = t('payments.orderLabel', { id: displayId })
        setSupportPrefillWithOrder(depositTplBase, orderLine, false)
        return
      } catch {
        // fall through to local flow
      }
    }

    // Local flow
    toast.message(t('payments.toast.prefill'))
    setSupportPrefill(prefill, false)
  }

  /**
   * confirmWithdraw
   * Confirm action, create application in server mode, toast order, prefill and navigate.
   */
  async function confirmWithdraw() {
    const ok = window.confirm(t('payments.confirm.withdraw'))
    if (!ok) return

    let prefill = withdrawTplBase

    if (serverMode && loggedIn) {
      try {
        const resp: any = await api.requestWithdraw({ asset: 'USDT', amount: 300, toAddress: '0x...' })
        const displayId =
          typeof resp?.displayId === 'string'
            ? resp.displayId
            : makeDisplayId('WITHDRAW', typeof resp?.id === 'number' ? resp.id : Date.now())
        toast.message(t('payments.toast.order', { id: displayId }))
        const orderLine = t('payments.orderLabel', { id: displayId })
        setSupportPrefillWithOrder(withdrawTplBase, orderLine, false)
        return
      } catch {
        // fall through to local flow
      }
    }

    // Local flow
    toast.message(t('payments.toast.prefill'))
    setSupportPrefill(prefill, false)
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16">
          <SectionBadge badge={t('payments.badge')} subtitle={t('payments.subtitle')} />

          {!loggedIn ? (
            <div className="mt-6">
              <GateCard />
            </div>
          ) : (
            <>
              {/* Hero title */}
              <div className="mt-5 grid lg:grid-cols-[1.2fr_.8fr] gap-10 items-start">
                <div>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                    <span className="block text-white">{t('payments.hero.line1')}</span>
                    <span className="block text-white">
                      {t('payments.hero.line2.prefix')}{' '}
                      <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                        {t('payments.hero.line2.highlight')}
                      </span>{' '}
                      {t('payments.hero.line2.suffix')}
                    </span>
                  </h1>

                  {/* Developer-view status text removed */}

                  <p className="mt-6 max-w-2xl text-white/70">
                    {t('payments.hero.desc')}
                  </p>

                  {/* Inline notice */}
                  <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-amber-300">
                        <Info className="h-5 w-5" />
                      </div>
                      <div className="text-sm">
                        <div className="font-semibold text-amber-200">{t('payments.notice.title')}</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-white/80 text-[13px]">
                          <li>{t('payments.notice.l1')}</li>
                          <li>{t('payments.notice.l2')}</li>
                          <li>{t('payments.notice.l3')}</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Supported assets */}
                  <div className="mt-8">
                    <div className="text-sm font-semibold text-white/85 mb-3">{t('payments.supported.title')}</div>
                    <div className="flex flex-wrap gap-2">
                      {supported.map((a) => (
                        <span
                          key={a.code}
                          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-[12px] text-white/80"
                        >
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
                            <Wallet className="h-3.5 w-3.5" />
                          </span>
                          {a.code}
                          <span className="text-white/50">•</span>
                          <span className="text-white/60">{a.chain}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: two step cards */}
                <div className="space-y-5">
                  <StepCard
                    title={t('payments.deposit.title')}
                    subtitle={t('payments.deposit.subtitle')}
                    icon={<Upload className="h-5 w-5" />}
                    steps={[
                      { label: t('payments.deposit.s1'), tip: t('payments.deposit.s1tip') },
                      { label: t('payments.deposit.s2'), tip: t('payments.deposit.s2tip') },
                      { label: t('payments.deposit.s3'), tip: t('payments.deposit.s3tip') },
                    ]}
                    cta={{
                      label: t('payments.deposit.cta'),
                      onClick: confirmDeposit,
                    }}
                  />

                  <StepCard
                    title={t('payments.withdraw.title')}
                    subtitle={t('payments.withdraw.subtitle')}
                    icon={<Download className="h-5 w-5" />}
                    steps={[
                      { label: t('payments.withdraw.s1') },
                      { label: t('payments.withdraw.s2'), tip: t('payments.withdraw.s2tip') },
                      { label: t('payments.withdraw.s3'), tip: t('payments.withdraw.s3tip') },
                    ]}
                    cta={{
                      label: t('payments.withdraw.cta'),
                      onClick: confirmWithdraw,
                    }}
                  />

                  {/* SLA and policy blurb */}
                  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-emerald-300" />
                      <div className="text-sm">
                        <div className="font-semibold">{t('payments.sla.title')}</div>
                        <ul className="mt-1 list-disc pl-4 space-y-1 text-white/80 text-[13px]">
                          <li>{t('payments.sla.l1')}</li>
                          <li>{t('payments.sla.l2')}</li>
                          <li>{t('payments.sla.l3')}</li>
                        </ul>
                      </div>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-2 text-[12px] text-white/60">
                      <ShieldCheck className="h-4 w-4 text-emerald-300" />
                      {t('payments.sla.note')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom CTAs */}
              <div className="mt-10 flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                  onClick={confirmDeposit}
                >
                  {t('payments.cta.deposit')}
                </Button>
                <Button
                  variant="outline"
                  className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                  onClick={confirmWithdraw}
                >
                  {t('payments.cta.withdraw')}
                </Button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default PaymentsPage

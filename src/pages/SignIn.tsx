/**
 * SignIn Page
 * -----------------------------------------
 * Glass card sign-in page with enhanced validation and safety practices.
 * - Local rate limit for failed attempts (5 tries within 5 min -> lock 2 min)
 * - Input maxLength
 * - Demo-only banner message
 * - Login success toast + redirect to Wallet
 * - New: Prefer backend login (mock API). On failure, fallback to local demo store.
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import TextField from '../components/forms/TextField'
import PasswordField from '../components/forms/PasswordField'
import { Mail, LogIn, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { required, minLen } from '../utils/validators'
import { toast } from 'sonner'

/**
 * Errors
 * -----------------------------------------
 * Error bag for the form.
 */
interface Errors {
  email?: string
  password?: string
  general?: string
}

/**
 * Sign-in guard data for local rate limiting.
 */
interface SignInGuard {
  count: number
  resetAt: number
  lockedUntil?: number
}

const GUARD_KEY = 'betx:signin-guard'
const WINDOW_MS = 5 * 60 * 1000 // 5 minutes window
const LOCK_MS = 30 * 1000   // lock for 30 seconds after too many attempts
const MAX_TRIES = 5

/**
 * readGuard
 * Safely read guard data from localStorage.
 */
function readGuard(): SignInGuard {
  try {
    const raw = localStorage.getItem(GUARD_KEY)
    if (!raw) return { count: 0, resetAt: 0 }
    const d = JSON.parse(raw) as SignInGuard
    return {
      count: typeof d.count === 'number' ? d.count : 0,
      resetAt: typeof d.resetAt === 'number' ? d.resetAt : 0,
      lockedUntil: typeof d.lockedUntil === 'number' ? d.lockedUntil : undefined,
    }
  } catch {
    return { count: 0, resetAt: 0 }
  }
}

/**
 * writeGuard
 * Persist guard data.
 */
function writeGuard(d: SignInGuard) {
  try {
    localStorage.setItem(GUARD_KEY, JSON.stringify(d))
  } catch {
    // ignore
  }
}

/**
 * resetGuard
 * Clear or reset the guard to an empty window.
 */
function resetGuard() {
  writeGuard({ count: 0, resetAt: 0, lockedUntil: undefined })
}

/**
 * registerAttempt
 * Increment failure count and update lock status when threshold exceeds.
 */
function registerAttempt() {
  const now = Date.now()
  const d = readGuard()
  // Reset window if expired
  if (!d.resetAt || now > d.resetAt) {
    const next: SignInGuard = { count: 1, resetAt: now + WINDOW_MS }
    writeGuard(next)
    return next
  }
  // In window
  const nextCount = (d.count || 0) + 1
  const next: SignInGuard = { ...d, count: nextCount }
  if (nextCount >= MAX_TRIES) {
    next.lockedUntil = now + LOCK_MS
  }
  writeGuard(next)
  return next
}

/**
 * lockMessage
 * Return a human readable lock remaining message when locked; otherwise empty string.
 */
function lockMessage(): string {
  const now = Date.now()
  const d = readGuard()
  if (d.lockedUntil && now < d.lockedUntil) {
    const secs = Math.max(1, Math.ceil((d.lockedUntil - now) / 1000))
    return `Too many attempts. Please wait ${secs}s and try again.`
  }
  return ''
}

/**
 * validate
 * Minimal client-side validation (demo only), using i18n messages.
 */
function validate(email: string, password: string, t: (k: string) => string): Errors {
  const errs: Errors = {}
  if (!required(email)) errs.email = t('signInPage.errors.emailRequired')
  if (!minLen(password, 6)) errs.password = t('signInPage.errors.passwordMin')
  return errs
}

/**
 * SignInPage
 * -----------------------------------------
 * Page component.
 */
const SignInPage: React.FC = () => {
  const { t } = useTranslation()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [errors, setErrors] = React.useState<Errors>({})
  const [loading, setLoading] = React.useState(false)
  const [lockInfo, setLockInfo] = React.useState(lockMessage())

  /** Check lock on mount & on interval */
  React.useEffect(() => {
    const tick = () => setLockInfo(lockMessage())
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  /**
   * tryBackendLogin
   * Try to login through mock API; returns:
   * - 'ok' when login success
   * - 'not_found' or 'wrong_password' when backend rejects
   * - 'skip' when API not available or request errored
   */
  async function tryBackendLogin(): Promise<'ok' | 'not_found' | 'wrong_password' | 'skip'> {
    try {
      const api = await import('../api/client')
      const avail = await api.isApiAvailable()
      if (!avail) return 'skip'
      const resp = await api.login(email, password)
      // Write a lightweight session similar to local demo shape
      const session = { email: resp.user.email, at: Date.now() }
      localStorage.setItem('betx:session', JSON.stringify(session))
      window.dispatchEvent(new CustomEvent('betx:session-changed', { detail: { loggedIn: true } }))
      return 'ok'
    } catch (e: any) {
      const msg = (e?.message || '').toString()
      if (msg.includes('HTTP 401')) return 'wrong_password'
      if (msg.includes('HTTP 404')) return 'not_found'
      return 'skip'
    }
  }

  /** Handle submit: validate + demo login + local rate limit + backend preferred */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    // Check lock state before validation
    const lockedMsg = lockMessage()
    if (lockedMsg) {
      setErrors({ general: lockedMsg })
      return
    }

    const v = validate(email, password, t)
    setErrors(v)
    if (Object.keys(v).length > 0) return

    setLoading(true)
    try {
      // Try backend first
      const backend = await tryBackendLogin()
      if (backend === 'ok') {
        await new Promise((r) => setTimeout(r, 300))
        setLoading(false)
        toast.success(t('toasts.welcomeBack'))
        window.location.hash = '#/wallet'
        return
      }
      if (backend === 'not_found') {
        registerAttempt()
        setErrors({ email: t('signInPage.errors.userNotFound') })
        setLockInfo(lockMessage())
        setLoading(false)
        return
      }
      if (backend === 'wrong_password') {
        registerAttempt()
        setErrors({ password: t('signInPage.errors.wrongPassword') })
        setLockInfo(lockMessage())
        setLoading(false)
        return
      }

      // Fallback to local demo store
      const mod = await import('../utils/authStore')
      const result = await mod.verifyUser(email, password)
      await new Promise((r) => setTimeout(r, 400))
      setLoading(false)
      if (result === 'not_found') {
        registerAttempt()
        setErrors({ email: t('signInPage.errors.userNotFound') })
        setLockInfo(lockMessage())
        return
      }
      if (result === 'wrong_password') {
        registerAttempt()
        setErrors({ password: t('signInPage.errors.wrongPassword') })
        setLockInfo(lockMessage())
        return
      }
      if (result === 'ok') {
        resetGuard()
        try {
          const session = { email: (await import('../utils/authStore')).normalizeEmail(email), at: Date.now() }
          localStorage.setItem('betx:session', JSON.stringify(session))
          window.dispatchEvent(new CustomEvent('betx:session-changed', { detail: { loggedIn: true } }))
        } catch {
          // ignore
        }
        // Welcome toast then navigate to wallet
        toast.success(t('toasts.welcomeBack'))
        window.location.hash = '#/wallet'
        return
      }
      registerAttempt()
      setErrors({ email: t('signInPage.errors.userNotFound') })
      setLockInfo(lockMessage())
    } catch {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-md px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16">
          {/* Demo-only banner */}
          <div className="mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[13px] text-amber-200 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Demo only — do not use real credentials.
          </div>

          {/* Card */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] backdrop-blur">
            {/* Soft outline glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-px rounded-2xl"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,.08), 0 0 38px rgba(16,185,129,.18)' }}
            />
            <div className="p-6 sm:p-7">
              {/* Header */}
              <div className="mb-6">
                <div className="mb-2 inline-flex items-center gap-2 rounded-md bg-white/5 ring-1 ring-white/10 px-2.5 py-1 text-[11px] text-white/80">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-400 text-black text-[10px] font-bold">
                    {t('signInPage.badgeShort')}
                  </span>
                  <span>{t('signInPage.badgeText')}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t('signInPage.title')}</h1>
                <p className="mt-1 text-sm text-white/70">{t('signInPage.subtitle')}</p>
              </div>

              {/* General lock/error message */}
              {lockInfo && (
                <div className="mb-3 rounded-md border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-[12px] text-rose-200">
                  {lockInfo}
                </div>
              )}

              {/* Form */}
              <form onSubmit={onSubmit} noValidate className="space-y-4">
                <TextField
                  label={t('signInPage.form.emailLabel')}
                  name="email"
                  type="email"
                  placeholder={t('signInPage.form.emailPlaceholder')}
                  value={email}
                  onChange={setEmail}
                  icon={<Mail className="h-4 w-4" />}
                  autoComplete="email"
                  error={errors.email}
                  maxLength={100}
                />
                <PasswordField
                  label={t('signInPage.form.passwordLabel')}
                  name="password"
                  placeholder={t('signInPage.form.passwordPlaceholder')}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                  error={errors.password}
                  maxLength={64}
                />

                {/* Actions grid: responsive equal columns */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    type="submit"
                    className="h-10 w-full rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    disabled={loading}
                  >
                    <LogIn className="h-4 w-4" />
                    {loading ? t('signInPage.loading') : t('auth.signIn')}
                  </Button>

                  {/* Secondary button */}
                  <Button
                    variant="outline"
                    className="bg-transparent w-full rounded-full border-white/20 text-white/90 hover:bg-white/10 h-10 md:h-auto md:min-h-10 md:py-2 text-center"
                    asChild
                  >
                    <a href="#/auth/sign-up" className="flex w-full items-center justify-center gap-2 md:px-2">
                      <span className="md:flex-1 md:whitespace-normal md:break-words md:leading-tight md:text-center">
                        {t('signInPage.form.linkToSignUp')}
                      </span>
                      <ArrowRight className="h-4 w-4 ml-1 shrink-0" />
                    </a>
                  </Button>
                </div>

                {/* Security note */}
                <div className="mt-4 flex items-center gap-2 text-[12px] text-white/60">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  {t('signInPage.securityNote')}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default SignInPage

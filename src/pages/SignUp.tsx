/**
 * SignUp Page
 * -----------------------------------------
 * Glass card sign-up page with enhanced validation and safety tips.
 * - Strong password check + common weak password blacklist
 * - Input maxLength
 * - Demo-only banner message
 * - Removed page-level BackgroundDecor (global background is provided)
 * - New: Prefer backend register (mock API) then fallback to local demo store
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import TextField from '../components/forms/TextField'
import PasswordField from '../components/forms/PasswordField'
import { Mail, UserPlus, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isEmail, minLen, isStrongPassword, isCommonPassword } from '../utils/validators'

/**
 * Errors
 * -----------------------------------------
 * Error bag for the form.
 */
interface Errors {
  email?: string
  password?: string
  confirm?: string
  agree?: string
}

/**
 * validate
 * -----------------------------------------
 * Client-side validation with stronger password rules.
 * Note: We reuse existing i18n keys to avoid i18n edits.
 */
function validate(email: string, password: string, confirm: string, agree: boolean, t: (k: string) => string): Errors {
  const errs: Errors = {}
  if (!email.trim()) errs.email = t('signUpPage.errors.emailRequired')
  else if (!isEmail(email)) errs.email = t('signUpPage.errors.emailInvalid')

  // Strong password check; reuse passwordMin message for any failure to avoid adding new i18n keys.
  if (!minLen(password, 8) || !isStrongPassword(password) || isCommonPassword(password)) {
    errs.password = t('signUpPage.errors.passwordMin')
  }

  if (confirm !== password) errs.confirm = t('signUpPage.errors.confirmMismatch')
  if (!agree) errs.agree = t('signUpPage.errors.agree')
  return errs
}

/**
 * SignUpPage
 * -----------------------------------------
 * Page component.
 */
const SignUpPage: React.FC = () => {
  const { t } = useTranslation()
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirm, setConfirm] = React.useState('')
  const [agree, setAgree] = React.useState(false)
  const [errors, setErrors] = React.useState<Errors>({})
  const [loading, setLoading] = React.useState(false)

  /**
   * tryBackendRegister
   * Try to register through mock API; returns true on success; false on email exists.
   */
  async function tryBackendRegister(): Promise<'ok' | 'exists' | 'skip'> {
    try {
      const api = await import('../api/client')
      const available = await api.isApiAvailable()
      if (!available) return 'skip'
      await api.register({ email, password })
      return 'ok'
    } catch (e: any) {
      // HTTP 400 -> email exists
      const msg = (e?.message || '').toString()
      if (msg.includes('HTTP 400')) return 'exists'
      return 'skip'
    }
  }

  /** Submit handler: validate + register via API (preferred) or local demo fallback */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = validate(email, password, confirm, agree, t)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setLoading(true)
    try {
      const backend = await tryBackendRegister()
      if (backend === 'ok') {
        await new Promise((r) => setTimeout(r, 250))
        setLoading(false)
        window.location.hash = '#/auth/sign-in'
        return
      }
      if (backend === 'exists') {
        setErrors((prev) => ({ ...prev, email: t('signUpPage.errors.emailExists') }))
        setLoading(false)
        return
      }
      // Fallback: local demo store
      const mod = await import('../utils/authStore')
      const res = await mod.createUser(email, password)
      if (!res.ok && res.reason === 'exists') {
        setErrors((prev) => ({ ...prev, email: t('signUpPage.errors.emailExists') }))
        setLoading(false)
        return
      }
      await new Promise((r) => setTimeout(r, 300))
      setLoading(false)
      window.location.hash = '#/auth/sign-in'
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
                    {t('signUpPage.badgeShort')}
                  </span>
                  <span>{t('signUpPage.badgeText')}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{t('signUpPage.title')}</h1>
                <p className="mt-1 text-sm text-white/70">{t('signUpPage.subtitle')}</p>
              </div>

              {/* Form */}
              <form onSubmit={onSubmit} noValidate className="space-y-4">
                <TextField
                  label={t('signUpPage.form.emailLabel')}
                  name="email"
                  type="email"
                  placeholder={t('signUpPage.form.emailPlaceholder')}
                  value={email}
                  onChange={setEmail}
                  icon={<Mail className="h-4 w-4" />}
                  autoComplete="email"
                  error={errors.email}
                  maxLength={100}
                />
                <PasswordField
                  label={t('signUpPage.form.passwordLabel')}
                  name="password"
                  placeholder={t('signUpPage.form.passwordPlaceholder')}
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  error={errors.password}
                  maxLength={64}
                />
                <PasswordField
                  label={t('signUpPage.form.confirmLabel')}
                  name="confirm"
                  placeholder={t('signUpPage.form.confirmPlaceholder')}
                  value={confirm}
                  onChange={setConfirm}
                  autoComplete="new-password"
                  error={errors.confirm}
                  maxLength={64}
                />

                {/* Terms agree */}
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-xs text-white/80">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="h-[14px] w-[14px] rounded border-white/20 bg-white/[.04] text-emerald-400 focus:ring-0"
                    />
                    {t('signUpPage.form.agreePrefix')}
                    <a className="text-emerald-300 hover:text-emerald-200 underline-offset-4 hover:underline" href="#/pages/terms">
                      {t('signUpPage.form.terms')}
                    </a>
                    <span className="mx-0.5">/</span>
                    <a className="text-emerald-300 hover:text-emerald-200 underline-offset-4 hover:underline" href="#/pages/privacy">
                      {t('signUpPage.form.privacy')}
                    </a>
                  </label>
                  {errors.agree && <p className="text-xs text-rose-300">{errors.agree}</p>}
                </div>

                {/* Actions */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    type="submit"
                    className="h-10 w-full rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    disabled={loading}
                  >
                    <UserPlus className="h-4 w-4" />
                    {loading ? t('signUpPage.loading') : t('auth.signUp')}
                  </Button>

                  {/* Secondary */}
                  <Button
                    variant="outline"
                    className="bg-transparent w-full rounded-full border-white/20 text-white/90 hover:bg-white/10 h-10 md:h-auto md:min-h-10 md:py-2 text-center"
                    asChild
                  >
                    <a href="#/auth/sign-in" className="flex w-full items-center justify-center gap-2 md:px-2">
                      <span className="md:flex-1 md:whitespace-normal md:break-words md:leading-tight md:text-center">
                        {t('signUpPage.form.linkToSignIn')}
                      </span>
                      <ArrowRight className="h-4 w-4 ml-1 shrink-0" />
                    </a>
                  </Button>
                </div>

                {/* Security note */}
                <div className="mt-4 flex items-center gap-2 text-[12px] text-white/60">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  {t('signUpPage.securityNote')}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default SignUpPage

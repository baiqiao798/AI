/**
 * Contact Page
 * -----------------------------------------
 * Contact page with left info and right glass card form.
 * Enhancements:
 * - Toast feedback (sonner) via global Toaster in Header
 * - Honeypot field to block bots
 * - Draft autosave/restore (localStorage)
 * - Message length counter and max limit
 * - "mailto" fallback link
 * - Unified InfoCard usage; removed page-level BackgroundDecor and Toaster (kept global)
 * - Visual tweak: remove any glow/shadow from right form card (no backdrop-blur, no soft outline glow, shadow-none)
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import TextField from '../components/forms/TextField'
import TextAreaField from '../components/forms/TextAreaField'
import { useTranslation } from 'react-i18next'
import { Mail, MessageSquare, Phone, MapPin, Send, ShieldCheck, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import SectionBadge from '../components/SectionBadge'
import { isEmail as isEmailValid } from '../utils/validators'
import InfoCard from '../components/common/InfoCard'

/**
 * Errors
 * Form error bag.
 */
interface Errors {
  name?: string
  email?: string
  subject?: string
  message?: string
  agree?: string
}

/**
 * Draft
 * Contact form draft stored in localStorage.
 */
interface Draft {
  name: string
  email: string
  subject: string
  message: string
  agree: boolean
}

/**
 * validate
 * Client-side form validation (demo only).
 */
function validate(
  name: string,
  email: string,
  message: string,
  agree: boolean,
  t: (k: string) => string
): Errors {
  const errs: Errors = {}
  if (!(name || '').trim()) errs.name = t('contact.errors.nameRequired')
  if (!(email || '').trim()) errs.email = t('contact.errors.emailRequired')
  else if (!isEmailValid(email)) errs.email = t('contact.errors.emailInvalid')
  if (!(message || '').trim() || (message || '').trim().length < 10) errs.message = t('contact.errors.messageRequired')
  if (!agree) errs.agree = t('contact.errors.agree')
  return errs
}

/**
 * ContactPage
 * Page component.
 */
const ContactPage: React.FC = () => {
  const { t } = useTranslation()

  // Form state
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [subject, setSubject] = React.useState('')
  const [message, setMessage] = React.useState('')
  const [agree, setAgree] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [errors, setErrors] = React.useState<Errors>({})
  const [sent, setSent] = React.useState(false)

  /** Honeypot (bot field) */
  const [botField, setBotField] = React.useState('')

  /** Draft key */
  const DRAFT_KEY = 'betx:contactDraft'

  /**
   * Restore draft on mount.
   */
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const d = JSON.parse(raw) as Draft
        setName(d.name || '')
        setEmail(d.email || '')
        setSubject(d.subject || '')
        setMessage(d.message || '')
        setAgree(!!d.agree)
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /**
   * Persist draft on changes.
   */
  React.useEffect(() => {
    const draft: Draft = { name, email, subject, message, agree }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
    } catch {
      // ignore
    }
  }, [name, email, subject, message, agree])

  /**
   * Build a mailto: URL using current form values.
   */
  function buildMailto(): string {
    const subj = subject?.trim() || 'Support Request'
    const bodyLines = [
      `Name: ${name || '-'}`,
      `Email: ${email || '-'}`,
      '',
      (message || '').trim(),
    ]
    const body = encodeURIComponent(bodyLines.join('\n'))
    const s = encodeURIComponent(subj)
    return `mailto:support@betx.gg?subject=${s}&body=${body}`
  }

  /**
   * Submit handler: validate -> fake send -> success toast.
   */
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSent(false)

    // Honeypot filled => likely bot
    if (botField && botField.trim().length > 0) {
      toast.error('Submission blocked')
      return
    }

    const v = validate(name, email, message, agree, t)
    setErrors(v)
    if (Object.keys(v).length > 0) {
      toast.error('Please check the form')
      return
    }

    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 700))
      setLoading(false)
      setSent(true)

      // Clear form + draft
      setName('')
      setEmail('')
      setSubject('')
      setMessage('')
      setAgree(false)
      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        // ignore
      }
      // Feedback
      toast.success(t('contact.success'))
    } catch {
      setLoading(false)
      toast.error('Network error, please retry')
    }
  }

  /** Message counter and max */
  const msgLen = message.trim().length
  const msgMax = 1000

  return (
    <div className="relative min-h-screen text-white">
      {/* Header */}
      <Header />

      {/* Main */}
      <main className="relative">
        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-6 lg:pt-16">
          <SectionBadge badge={t('header.nav.contact')} subtitle={t('contact.subtitle')} />

          <div className="grid lg:grid-cols-2 gap-10 items-start mt-5">
            {/* Left: title & info */}
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                <span className="block text-white">{t('contact.title.line1')}</span>
                <span className="block text-white">
                  {t('contact.title.prefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-cyan-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,.35)]">
                    {t('contact.title.highlight')}
                  </span>
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-white/70">{t('contact.intro')}</p>

              {/* Quick contacts (unified InfoCard) */}
              <div className="mt-8 grid sm:grid-cols-2 gap-4 max-w-xl">
                <InfoCard icon={<Mail className="h-5 w-5" />} title={t('contact.side.email')} desc="support@betx.gg" />
                <InfoCard icon={<Phone className="h-5 w-5" />} title={t('contact.side.phone')} desc="+1 (555) 010-8899" />
                <InfoCard icon={<MapPin className="h-5 w-5" />} title={t('contact.side.hours')} desc={t('contact.side.hoursValue')} />
                <InfoCard icon={<MessageSquare className="h-5 w-5" />} title={t('contact.form.subjectLabel')} desc={t('contact.form.subjectPlaceholder')} />
              </div>

              {/* Direct email fallback */}
              <div className="mt-6">
                <Button
                  variant="outline"
                  className="bg-transparent h-10 rounded-full border-white/20 text-white/90 hover:bg-white/10 shadow-none"
                  asChild
                >
                  <a href={buildMailto()} rel="noopener noreferrer">
                    {t('contact.form.sendAlt') || 'Email us directly'}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>

            {/* Right: form card — remove glow/blur/shadow */}
            <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-white/[.03] shadow-none">
              <div className="p-6 sm:p-7">
                {/* Card title */}
                <div className="mb-5">
                  <div className="mb-2 inline-flex items-center gap-2 rounded-md bg-white/5 ring-1 ring-white/10 px-2.5 py-1 text-[11px] text-white/80">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-400 text-black text-[10px] font-bold">
                      CT
                    </span>
                    <span>{t('contact.badgeText')}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold">{t('contact.form.title')}</h2>
                </div>

                {/* Success tip */}
                {sent && (
                  <div className="mb-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200">
                    {t('contact.success')}
                  </div>
                )}

                {/* Form */}
                <form onSubmit={onSubmit} noValidate className="space-y-4">
                  {/* Honeypot */}
                  <label className="sr-only" htmlFor="company">Company</label>
                  <input
                    id="company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    value={botField}
                    onChange={(e) => setBotField(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <TextField
                    label={t('contact.form.nameLabel')}
                    name="name"
                    placeholder={t('contact.form.namePlaceholder')}
                    value={name}
                    onChange={setName}
                    error={errors.name}
                    maxLength={60}
                  />
                  <TextField
                    label={t('contact.form.emailLabel')}
                    name="email"
                    type="email"
                    placeholder={t('contact.form.emailPlaceholder')}
                    value={email}
                    onChange={setEmail}
                    autoComplete="email"
                    error={errors.email}
                    maxLength={100}
                  />
                  <TextField
                    label={t('contact.form.subjectLabel')}
                    name="subject"
                    placeholder={t('contact.form.subjectPlaceholder')}
                    value={subject}
                    onChange={setSubject}
                    error={errors.subject}
                    maxLength={120}
                  />
                  <div>
                    <TextAreaField
                      label={t('contact.form.messageLabel')}
                      name="message"
                      placeholder={t('contact.form.messagePlaceholder')}
                      value={message}
                      onChange={(v) => {
                        if (v.length <= msgMax) setMessage(v)
                      }}
                      rows={6}
                      error={errors.message}
                    />
                    <div className="mt-1 flex items-center justify-end text-[11px] text-white/50">
                      {msgLen} / {msgMax}
                    </div>
                  </div>

                  {/* Privacy consent */}
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-xs text-white/80">
                      <input
                        type="checkbox"
                        checked={agree}
                        onChange={(e) => setAgree(e.target.checked)}
                        className="h-[14px] w-[14px] rounded border-white/20 bg-white/[.04] text-emerald-400 focus:ring-0"
                      />
                      {t('contact.form.agreePrefix')}{' '}
                      <a className="text-emerald-300 hover:text-emerald-200 underline-offset-4 hover:underline" href="#/pages/privacy">
                        {t('contact.form.privacy')}
                      </a>
                    </label>
                    {errors.agree && <p className="text-xs text-rose-300">{errors.agree}</p>}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex flex-wrap gap-3 items-center">
                    <Button
                      type="submit"
                      className="h-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2 shadow-none"
                      disabled={loading}
                    >
                      <Send className="h-4 w-4" />
                      {loading ? t('contact.sending') : t('contact.form.send')}
                    </Button>
                    <div className="inline-flex items-center gap-2 text-[12px] text-white/60">
                      <ShieldCheck className="h-4 w-4 text-emerald-300" />
                      {t('signInPage.securityNote')}
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default ContactPage

/**
 * Support Page
 * -----------------------------------------
 * Online support chat demo with prefill integration and clear Wallet/Payments entries.
 * - Reads prefill from utils/supportPrefill
 * - Provides prominent navigation back to Wallet and Payments
 * - Simple local chat history for demo purposes only
 */

import React from 'react'
import Header from '../components/layout/Header'
import SectionBadge from '../components/SectionBadge'
import { Button } from '../components/ui/button'
import { useTranslation } from 'react-i18next'
import { readSupportPrefill } from '../utils/supportPrefill'
import { LifeBuoy, Wallet, ArrowLeftRight, SendHorizonal } from 'lucide-react'

/**
 * ChatMsg
 * A single chat message item.
 */
interface ChatMsg {
  id: string
  from: 'bot' | 'me'
  text: string
  at: number
}

/**
 * usePrefill
 * Read and clear prefill data when arriving from Payments/Wallet.
 */
function usePrefill() {
  const [text, setText] = React.useState<string>('')
  React.useEffect(() => {
    const payload = readSupportPrefill()
    if (payload?.text) setText(payload.text)
  }, [])
  return { text, setText }
}

/**
 * SupportPage
 * Main component.
 */
const SupportPage: React.FC = () => {
  const { t } = useTranslation()
  const { text, setText } = usePrefill()
  const [msgs, setMsgs] = React.useState<ChatMsg[]>(() => [
    { id: 'greet', from: 'bot', text: t('support.chat.greeting'), at: Date.now() },
  ])
  const [sending, setSending] = React.useState(false)

  /** send current input */
  async function onSend() {
    const val = text.trim()
    if (!val) return
    const my: ChatMsg = { id: `m_${Date.now()}`, from: 'me', text: val, at: Date.now() }
    setMsgs((prev) => [...prev, my])
    setText('')
    setSending(true)
    // Simulate a quick automated reply for demo
    await new Promise((r) => setTimeout(r, 500))
    const bot: ChatMsg = {
      id: `b_${Date.now()}`,
      from: 'bot',
      text:
        val.toLowerCase().includes('withdraw') || val.toLowerCase().includes('deposit')
          ? t('support.bot.payouts')
          : t('support.bot.default'),
      at: Date.now(),
    }
    setMsgs((prev) => [...prev, bot])
    setSending(false)
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16">
          <SectionBadge badge={t('support.badge')} subtitle={t('support.subtitle')} />

          {/* Top action bar to return to Wallet/Payments */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
              asChild
            >
              <a href="#/wallet">
                <Wallet className="h-4 w-4" />
                Wallet
              </a>
            </Button>
            <Button
              variant="outline"
              className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
              asChild
            >
              <a href="#/payments">
                <ArrowLeftRight className="h-4 w-4" />
                Payments
              </a>
            </Button>
          </div>

          {/* Intro */}
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[.03] p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-emerald-300">
                <LifeBuoy className="h-5 w-5" />
              </div>
              <div className="text-sm text-white/80">
                {t('support.intro')}
                <div className="mt-1 text-[12px] text-white/60">{t('support.prefillNote')}</div>
              </div>
            </div>
          </div>

          {/* Chat panel */}
          <div className="mt-6 grid lg:grid-cols-[1.1fr_.9fr] gap-6 items-start">
            {/* Messages */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
              <div className="p-5 sm:p-6 max-h-[60vh] overflow-auto space-y-3">
                {msgs.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                      m.from === 'me'
                        ? 'ml-auto bg-emerald-500/20 text-emerald-100'
                        : 'bg-white/10 text-white/90'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>

              {/* Composer */}
              <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t('support.chat.placeholder') || 'Type your message…'}
                    className="flex-1 h-11 rounded-lg bg-white/[.06] border border-white/10 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400/40"
                    maxLength={2000}
                  />
                  <Button
                    className="h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    disabled={sending || text.trim().length === 0}
                    onClick={onSend}
                  >
                    <SendHorizonal className="h-4 w-4" />
                    {t('support.chat.send')}
                  </Button>
                </div>

                {/* Quick suggestions */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {['account', 'payouts', 'fairness', 'partnership'].map((k) => (
                    <Button
                      key={k}
                      variant="outline"
                      className="bg-transparent h-8 rounded-full border-white/20 text-white/90 hover:bg-white/10"
                      onClick={() => setText(t(`support.chat.quick.${k}`))}
                    >
                      {t(`support.chat.quick.${k}`)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Side info (simple) */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
              <div className="text-sm text-white/70">{t('support.info.live')}</div>
              <div className="mt-1 text-[13px] text-white/60">{t('support.info.liveDesc')}</div>

              <div className="mt-5 rounded-xl border border-white/10 bg-white/[.03] p-4">
                <div className="text-sm font-semibold text-white">Shortcuts</div>
                <ul className="mt-2 list-disc pl-4 space-y-1 text-[13px] text-white/70">
                  <li><a className="underline hover:text-white" href="#/wallet">Open Wallet</a></li>
                  <li><a className="underline hover:text-white" href="#/payments">Open Payments</a></li>
                  <li><a className="underline hover:text-white" href="#/games">Browse Games</a></li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default SupportPage

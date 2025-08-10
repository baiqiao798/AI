/**
 * SupportAgent Page
 * -----------------------------------------
 * Customer service console (agent side).
 * - Gate login with fixed accounts: kefu1/kefu2/kefu3 (username = password)
 * - On success, show a chat UI connected to the same localStorage channel as user Support page.
 * - Messages are synchronized via localStorage (same-origin tabs) using the key "betx:supportChat".
 * - Server mode: To avoid mismatch with backend history, local reply is disabled with a banner.
 */

import React from 'react'
import Header from '../components/layout/Header'
import { Button } from '../components/ui/button'
import { LogIn, LogOut, Send, ShieldCheck, UserCircle2, Wifi } from 'lucide-react'
import { detectServerMode } from '../utils/apiMode'

/** ChatMessage: shared with Support page. */
interface ChatMessage {
  id: string
  role: 'user' | 'bot' | 'agent'
  text: string
  at: number
}

/** AgentSession */
interface AgentSession {
  user: 'kefu1' | 'kefu2' | 'kefu3'
  at: number
}

/** Storage keys */
const CHAT_KEY = 'betx:supportChat'
const AGENT_KEY = 'betx:kefu:session'

/** loadChat: read chat list from localStorage */
function loadChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as ChatMessage[]
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/** saveChat: persist chat to localStorage */
function saveChat(list: ChatMessage[]) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

/** getAgentSession: read current agent session */
function getAgentSession(): AgentSession | null {
  try {
    const raw = localStorage.getItem(AGENT_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as AgentSession
    if (data && (data.user === 'kefu1' || data.user === 'kefu2' || data.user === 'kefu3')) return data
    return null
  } catch {
    return null
  }
}

/** writeAgentSession: persist agent session */
function writeAgentSession(s: AgentSession | null) {
  try {
    if (!s) localStorage.removeItem(AGENT_KEY)
    else localStorage.setItem(AGENT_KEY, JSON.stringify(s))
  } catch {
    // ignore
  }
}

/** Guard check */
function isValidAgentCredential(u: string, p: string): u is AgentSession['user'] {
  const allowed = ['kefu1', 'kefu2', 'kefu3'] as const
  return (allowed as readonly string[]).includes(u) && u === p
}

/** LoginForm: agent login */
const LoginForm: React.FC<{ onSuccess: (user: AgentSession['user']) => void }> = ({ onSuccess }) => {
  const [username, setUsername] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [error, setError] = React.useState<string>('')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const u = username.trim()
    const p = password
    if (isValidAgentCredential(u, p)) {
      onSuccess(u as AgentSession['user'])
    } else {
      setError('Invalid credentials. Only whitelisted agent accounts are allowed.')
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-5 text-center">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold">Support Agent Sign In</h1>
        <p className="mt-1 text-sm text-white/70">Whitelisted accounts only: kefu1, kefu2, kefu3.</p>
      </div>

      {error && (
        <div className="mb-3 rounded-md border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-[12px] text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1 block text-[13px] text-white/80">Username</label>
          <input
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            maxLength={32}
            className="w-full h-11 rounded-xl bg-white/[.06] border border-white/10 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400/40"
            placeholder="kefu1"
          />
        </div>
        <div>
          <label className="mb-1 block text-[13px] text-white/80">Password</label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            maxLength={64}
            className="w-full h-11 rounded-xl bg-white/[.06] border border-white/10 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400/40"
            placeholder="kefu1"
          />
        </div>
        <Button type="submit" className="h-11 w-full rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2">
          <LogIn className="h-4 w-4" />
          Sign In
        </Button>
      </form>

      <div className="mt-4 text-[12px] text-white/50">
        Tip: For demo only. Do not enter real credentials.
      </div>
    </div>
  )
}

/** AgentChat: main console after login */
const AgentChat: React.FC<{ session: AgentSession; onSignOut: () => void; serverMode: boolean }> = ({ session, onSignOut, serverMode }) => {
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => loadChat())
  const [input, setInput] = React.useState<string>('')

  // Persist on changes
  React.useEffect(() => {
    saveChat(messages)
  }, [messages])

  // Cross-tab sync
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CHAT_KEY) {
        setMessages(loadChat())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    const now = Date.now()
    const m: ChatMessage = { id: `a_${now}`, role: 'agent', text: trimmed, at: now }
    setMessages((prev) => [...prev, m])
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const text = input
    setInput('')
    send(text)
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <UserCircle2 className="h-5 w-5 text-emerald-300" />
          <span className="text-white/80">Signed in as</span>
          <span className="font-semibold text-white">{session.user}</span>
        </div>
        <Button
          variant="outline"
          className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
          onClick={onSignOut}
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>

      {serverMode && (
        <div className="px-4 py-2 bg-amber-400/10 border-b border-amber-400/30 text-amber-200 text-[12px] flex items-center gap-2">
          <Wifi className="h-4 w-4" />
          Server mode active. Agent demo replies are disabled to avoid inconsistency with backend history.
        </div>
      )}

      <div className="p-4 space-y-3 max-h-[60vh] overflow-auto">
        {messages.length === 0 ? (
          <div className="text-center text-sm text-white/60 py-8">
            Waiting for customer messages…
          </div>
        ) : (
          messages.map((m) => {
            const isAgent = m.role === 'agent'
            const isUser = m.role === 'user'
            const align = isAgent ? 'justify-end' : 'justify-start'
            const bubble =
              isAgent
                ? 'bg-cyan-500 text-black' // agent bubble
                : isUser
                  ? 'bg-emerald-500 text-black' // user bubble
                  : 'bg-white/10 text-white' // bot bubble
            return (
              <div key={m.id} className={`flex ${align}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${bubble}`}>
                  {m.text.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t border-white/10 bg-black/20 px-3 py-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder={serverMode ? 'Disabled in server mode' : 'Type a reply…'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 h-10 rounded-xl bg-white/[.06] border border-white/10 px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400/40"
            aria-label="Type a reply"
            disabled={serverMode}
          />
          <Button type="submit" className="h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2" disabled={serverMode}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </div>
      </form>
    </div>
  )
}

/** SupportAgentPage: root */
const SupportAgentPage: React.FC = () => {
  const [session, setSession] = React.useState<AgentSession | null>(() => getAgentSession())
  const [serverMode, setServerMode] = React.useState(false)

  React.useEffect(() => {
    let cancelled = false
    ;(async () => {
      const on = await detectServerMode()
      if (!cancelled) setServerMode(on)
    })()
    return () => { cancelled = true }
  }, [])

  function handleSuccess(user: AgentSession['user']) {
    const s: AgentSession = { user, at: Date.now() }
    writeAgentSession(s)
    setSession(s)
  }

  function handleSignOut() {
    writeAgentSession(null)
    setSession(null)
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />
      <main className="relative">
        <section className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-10 pb-24 lg:pt-16">
          {session ? (
            <>
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 rounded-md bg-white/5 ring-1 ring-white/10 px-2.5 py-1 text-[11px] text-white/80">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-emerald-400 text-black text-[10px] font-bold">
                    cs
                  </span>
                  <span>Support Agent Console</span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Live Chat</h1>
                <p className="mt-1 text-sm text-white/70">Connected to customer chat on this site.</p>
              </div>
              <AgentChat session={session} onSignOut={handleSignOut} serverMode={serverMode} />
            </>
          ) : (
            <LoginForm onSuccess={handleSuccess} />
          )}
        </section>
      </main>
    </div>
  )
}

export default SupportAgentPage

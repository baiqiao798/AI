/**
 * UserMenu
 * -----------------------------------------
 * Top-right user menu:
 * - Shows sign-in/up buttons when logged out
 * - When logged in: avatar trigger with dropdown actions
 */

import React from 'react'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from './ui/dropdown-menu'
import { User, LogOut, LifeBuoy, Home } from 'lucide-react'

/**
 * Session
 * -----------------------------------------
 * Lightweight session payload written by SignIn.
 */
interface Session {
  email: string
  at: number
}

/**
 * getSession
 * -----------------------------------------
 * Read session from localStorage.
 */
function getSession(): Session | null {
  try {
    const raw = localStorage.getItem('betx:session')
    if (!raw) return null
    const data = JSON.parse(raw) as Session
    if (data && typeof data.email === 'string') return data
    return null
  } catch {
    return null
  }
}

/**
 * signOut
 * -----------------------------------------
 * Clear session and broadcast a change event.
 * Try server-side logout if API is available to clear cookies.
 */
async function signOut() {
  try {
    const api = await import('../api/client')
    const avail = await api.isApiAvailable()
    if (avail) {
      try {
        await api.logout()
      } catch {
        // ignore API errors, continue local signout
      }
    }
  } catch {
    // ignore dynamic import failure
  }
  try {
    localStorage.removeItem('betx:session')
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent('betx:session-changed', { detail: { loggedIn: false } }))
  window.location.hash = '#/'
}

/**
 * useSessionState
 * -----------------------------------------
 * Maintain login state and subscribe to storage/custom events to sync across the app.
 */
function useSessionState() {
  const [session, setSession] = React.useState<Session | null>(() => getSession())

  React.useEffect(() => {
    const onCustom = () => setSession(getSession())
    window.addEventListener('betx:session-changed', onCustom as EventListener)

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'betx:session') setSession(getSession())
    }
    window.addEventListener('storage', onStorage)

    const onHash = () => setSession(getSession())
    window.addEventListener('hashchange', onHash)

    return () => {
      window.removeEventListener('betx:session-changed', onCustom as EventListener)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])

  return session
}

/**
 * UserMenu
 * -----------------------------------------
 * Right side user area in the header.
 */
const UserMenu: React.FC = () => {
  const session = useSessionState()
  const loggedIn = !!session
  const email = session?.email || ''

  if (!loggedIn) {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10"
          asChild
        >
          <a href="#/auth/sign-in">Sign In</a>
        </Button>
        <Button className="h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold" asChild>
          <a href="#/auth/sign-up">Sign Up</a>
        </Button>
      </div>
    )
  }

  // Logged in: avatar trigger + dropdown
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 border border-white/15 hover:bg-emerald-500/25 transition"
          aria-label="User menu"
          title={email}
        >
          <User className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-[220px]">
        <DropdownMenuLabel className="text-xs">
          Signed in as
          <div className="mt-1 text-[13px] font-medium">{email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="#/" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Home
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="#/support" className="flex items-center gap-2">
            <LifeBuoy className="h-4 w-4" />
            Support
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => { void signOut() }}
          className="text-rose-300 focus:text-rose-400"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserMenu

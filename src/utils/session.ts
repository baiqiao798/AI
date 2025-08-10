/**
 * session.ts
 * -----------------------------------------
 * Unified session helpers for the app:
 * - Read/Write/Clear session from localStorage
 * - Broadcast a custom event for cross-component sync
 */

export interface Session {
  /** Logged-in email */
  email: string
  /** Login timestamp (ms) */
  at: number
}

/** LocalStorage key used across the app */
export const SESSION_KEY = 'betx:session'

/**
 * getSession
 * Read current session safely.
 */
export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Session
    if (data && typeof data.email === 'string') return data
    return null
  } catch {
    return null
  }
}

/**
 * setSession
 * Save session and notify listeners.
 */
export function setSession(s: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(s))
  } catch {
    // ignore
  }
  dispatchSessionChanged(true)
}

/**
 * clearSession
 * Remove session and notify listeners.
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
  dispatchSessionChanged(false)
}

/**
 * dispatchSessionChanged
 * Fire a DOM CustomEvent for app-wide sync.
 */
export function dispatchSessionChanged(loggedIn: boolean) {
  window.dispatchEvent(new CustomEvent('betx:session-changed', { detail: { loggedIn } }))
}

/**
 * subscribeSession
 * Subscribe to session-changed and storage events, returns an unsubscribe fn.
 */
export function subscribeSession(cb: () => void): () => void {
  const onCustom = () => cb()
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_KEY) cb()
  }
  window.addEventListener('betx:session-changed', onCustom as EventListener)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener('betx:session-changed', onCustom as EventListener)
    window.removeEventListener('storage', onStorage)
  }
}

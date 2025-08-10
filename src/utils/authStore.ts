/**
 * authStore
 * -----------------------------------------
 * Lightweight local auth store for demo only:
 * - Persists users to localStorage
 * - Uses Web Crypto to generate SHA-256 password hashes
 * Do NOT use in production.
 */

export interface StoredUser {
  /** Normalized email (trimmed, lowercased) */
  email: string
  /** SHA-256 hash as hex string */
  passwordHash: string
  /** Registration timestamp (ms) */
  createdAt: number
}

/** LocalStorage key */
const KEY = 'betx:users'

/**
 * normalizeEmail
 * Trim and lowercase the email.
 */
export function normalizeEmail(email: string): string {
  return (email || '').trim().toLowerCase()
}

/**
 * bufferToHex
 * Convert ArrayBuffer to a hex string.
 */
function bufferToHex(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * hashPassword
 * Compute password SHA-256 hex. If Web Crypto is unavailable, fall back to a reversible demo-only method.
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const enc = new TextEncoder()
    const data = enc.encode(password)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return bufferToHex(digest)
  } catch {
    // Fallback: simple Base64 + reverse (demo only)
    try {
      return btoa(password).split('').reverse().join('')
    } catch {
      return password // worst-case fallback
    }
  }
}

/**
 * getUsers
 * Read user list from localStorage.
 */
export function getUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as StoredUser[]
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

/**
 * setUsers
 * Persist user list to localStorage.
 */
function setUsers(list: StoredUser[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // ignore
  }
}

/**
 * createUser
 * Create a new user. If the email already exists, return reason "exists".
 */
export async function createUser(email: string, password: string): Promise<
  | { ok: true; user: StoredUser }
  | { ok: false; reason: 'exists' | 'unknown' }
> {
  const e = normalizeEmail(email)
  const users = getUsers()
  if (users.some((u) => u.email === e)) {
    return { ok: false, reason: 'exists' }
  }
  const ph = await hashPassword(password)
  const user: StoredUser = { email: e, passwordHash: ph, createdAt: Date.now() }
  users.push(user)
  setUsers(users)
  return { ok: true, user }
}

/**
 * verifyUser
 * Verify a user login.
 * - not_found: email not registered
 * - wrong_password: password mismatch
 * - ok: verified
 */
export async function verifyUser(email: string, password: string): Promise<'ok' | 'not_found' | 'wrong_password' | 'error'> {
  try {
    const e = normalizeEmail(email)
    const users = getUsers()
    const u = users.find((x) => x.email === e)
    if (!u) return 'not_found'
    const ph = await hashPassword(password)
    if (u.passwordHash !== ph) return 'wrong_password'
    return 'ok'
  } catch {
    return 'error'
  }
}

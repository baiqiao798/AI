/**
 * validators.ts
 * -----------------------------------------
 * Simple form validators shared across pages.
 * Extended with password strength and weak-password blacklist.
 */

export interface ValidationResult {
  ok: boolean
  message?: string
}

/**
 * required
 * Check that a string has non-whitespace characters.
 */
export function required(v: string): boolean {
  return (v ?? '').trim().length > 0
}

/**
 * minLen
 * Check that a string's length is at least n.
 */
export function minLen(v: string, n: number): boolean {
  return (v ?? '').length >= n
}

/**
 * isEmail
 * Naive email validator for demo purposes.
 */
export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

/**
 * isCommonPassword
 * Returns true if password is in a tiny blacklist of common weak passwords.
 * Note: This list is intentionally short for demo; do NOT rely on it for production.
 */
export function isCommonPassword(pw: string): boolean {
  const s = (pw || '').toLowerCase()
  const common = new Set([
    '123456',
    'password',
    '123456789',
    'qwerty',
    '111111',
    '12345678',
    'abc123',
    'password1',
    '123123',
  ])
  return common.has(s)
}

/**
 * isStrongPassword
 * Basic strong password heuristic:
 * - length >= 8
 * - includes at least 3 of 4 categories: lowercase, uppercase, digit, special
 */
export function isStrongPassword(pw: string): boolean {
  const v = pw || ''
  if (v.length < 8) return false
  let cat = 0
  if (/[a-z]/.test(v)) cat++
  if (/[A-Z]/.test(v)) cat++
  if (/\d/.test(v)) cat++
  if (/[^A-Za-z0-9]/.test(v)) cat++
  return cat >= 3
}

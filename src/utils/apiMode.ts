/**
 * apiMode.ts
 * -----------------------------------------
 * Unified server-mode detector:
 * - true when API is reachable and user is logged in (/me OK)
 * - false otherwise (fall back to local demo mode)
 */

import * as api from '../api/client'

/**
 * detectServerMode
 * Try /health then /me to ensure authenticated server usage.
 */
export async function detectServerMode(): Promise<boolean> {
  try {
    const avail = await api.isApiAvailable()
    if (!avail) return false
    try {
      await api.getMe()
      return true
    } catch {
      return false
    }
  } catch {
    return false
  }
}

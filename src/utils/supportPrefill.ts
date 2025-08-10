/**
 * supportPrefill.ts
 * -----------------------------------------
 * Helpers for Support page prefill:
 * - setSupportPrefill: save template to localStorage and navigate to Support
 * - readSupportPrefill: read & clear template (Support page uses this)
 * - insertSecondLine: insert a line after the first line in a multi-line template
 * - setSupportPrefillWithOrder: convenience to insert an order line as line 2 then navigate
 */

export interface PrefillPayload {
  /** Text to prefill in chat input */
  text: string
  /** Auto-send toggle (unused by default for safety) */
  auto?: boolean
}

/** Storage key shared across pages */
export const SUPPORT_PREFILL_KEY = 'betx:supportPrefill'

/**
 * setSupportPrefill
 * Save payload then navigate to Support page.
 */
export function setSupportPrefill(text: string, auto = false) {
  const payload: PrefillPayload = { text, auto }
  try {
    localStorage.setItem(SUPPORT_PREFILL_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage errors
  }
  // Always navigate to Support
  window.location.hash = '#/support'
}

/**
 * readSupportPrefill
 * Read and clear payload for Support page consumption.
 */
export function readSupportPrefill(): PrefillPayload | null {
  try {
    const raw = localStorage.getItem(SUPPORT_PREFILL_KEY)
    if (!raw) return null
    localStorage.removeItem(SUPPORT_PREFILL_KEY)
    return JSON.parse(raw) as PrefillPayload
  } catch {
    return null
  }
}

/**
 * insertSecondLine
 * Insert a custom line as the second line of a multi-line template.
 */
export function insertSecondLine(tpl: string, line: string): string {
  const lines = tpl.split('\n')
  lines.splice(1, 0, line)
  return lines.join('\n')
}

/**
 * setSupportPrefillWithOrder
 * Build a prefill by inserting the given order line as line 2, then save and navigate.
 */
export function setSupportPrefillWithOrder(baseTemplate: string, orderLine: string, auto = false) {
  const text = insertSecondLine(baseTemplate, orderLine)
  setSupportPrefill(text, auto)
}

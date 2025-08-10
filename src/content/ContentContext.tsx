/**
 * ContentProvider & runtime overrides
 * -----------------------------------------
 * Load default site content, merge with localStorage overrides in real time,
 * and expose helpers for Admin Content page.
 */

import React from 'react'
import { DEFAULT_CONTENT, CONTENT_STORAGE_KEY, SiteContent } from './site'

/**
 * deepMerge
 * Shallow-safe deep merge for plain objects. Arrays/primitive values are replaced.
 */
function deepMerge<T extends Record<string, any>>(base: T, override: Partial<T>): T {
  const isObj = (v: any) => v && typeof v === 'object' && !Array.isArray(v)
  const out: any = { ...base }
  for (const key of Object.keys(override || {})) {
    const bv = (base as any)[key]
    const ov = (override as any)[key]
    if (isObj(bv) && isObj(ov)) {
      out[key] = deepMerge(bv, ov)
    } else {
      out[key] = ov as any
    }
  }
  return out
}

/**
 * parseOverlay
 * Parse JSON string to object; return {} on failure.
 */
function parseOverlay(json: string | null): Partial<SiteContent> {
  if (!json) return {}
  try {
    const obj = JSON.parse(json)
    if (obj && typeof obj === 'object') return obj
    return {}
  } catch {
    return {}
  }
}

/**
 * ContentContextValue
 * Provided APIs for consumers and the admin panel.
 */
export interface ContentContextValue {
  /** Effective merged content (defaults + overrides) */
  content: SiteContent
  /** Raw JSON string stored in localStorage (override only) */
  overlayJSON: string
  /** Save override JSON; throws on invalid JSON */
  saveOverlay: (json: string) => void
  /** Clear override (keep defaults) */
  clearOverride: () => void
  /** Reset to defaults and replace override with recommended template(optional) */
  resetToDefault: () => void
  /** Force reload from localStorage (e.g. external change) */
  reload: () => void
}

/**
 * ContentContext
 * React context for site content.
 */
const ContentContext = React.createContext<ContentContextValue | null>(null)

/**
 * ContentProvider
 * Load defaults + overlay, listen to storage changes, and provide merged content.
 */
export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overlayJSON, setOverlayJSON] = React.useState<string>(() => {
    return localStorage.getItem(CONTENT_STORAGE_KEY) || ''
  })
  const [content, setContent] = React.useState<SiteContent>(() => {
    const merged = deepMerge(DEFAULT_CONTENT, parseOverlay(overlayJSON))
    return merged
  })

  /** Apply an overlay JSON string to state + storage */
  const applyOverlay = React.useCallback((json: string) => {
    setOverlayJSON(json)
    const merged = deepMerge(DEFAULT_CONTENT, parseOverlay(json))
    setContent(merged)
  }, [])

  /** Save overlay to localStorage; validate JSON first */
  const saveOverlay = React.useCallback((json: string) => {
    // Validate JSON first
    JSON.parse(json)
    localStorage.setItem(CONTENT_STORAGE_KEY, json)
    applyOverlay(json)
  }, [applyOverlay])

  /** Clear override completely */
  const clearOverride = React.useCallback(() => {
    localStorage.removeItem(CONTENT_STORAGE_KEY)
    applyOverlay('')
  }, [applyOverlay])

  /** Reset to default (no override) */
  const resetToDefault = React.useCallback(() => {
    localStorage.removeItem(CONTENT_STORAGE_KEY)
    applyOverlay('')
  }, [applyOverlay])

  /** Force reload from storage */
  const reload = React.useCallback(() => {
    applyOverlay(localStorage.getItem(CONTENT_STORAGE_KEY) || '')
  }, [applyOverlay])

  /** Cross-tab sync */
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONTENT_STORAGE_KEY) {
        applyOverlay(e.newValue || '')
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [applyOverlay])

  const value: ContentContextValue = {
    content,
    overlayJSON,
    saveOverlay,
    clearOverride,
    resetToDefault,
    reload,
  }

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

/**
 * useContent
 * Hook to access site content and admin helpers.
 */
export function useContent(): ContentContextValue {
  const ctx = React.useContext(ContentContext)
  if (!ctx) {
    throw new Error('useContent must be used within <ContentProvider>')
  }
  return ctx
}

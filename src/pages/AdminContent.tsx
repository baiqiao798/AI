/**
 * AdminContent Page (Local Only)
 * -----------------------------------------
 * A lightweight content manager for real-time edits without backend.
 * - Edit JSON overrides and save to localStorage
 * - Instantly reflected across the site via ContentProvider
 * - Quick actions for the global banner
 */

import React from 'react'
import Header from '../components/layout/Header'
import SectionBadge from '../components/SectionBadge'
import { Button } from '../components/ui/button'
import { useContent } from '../content/ContentContext'
import { Info, Save, RefreshCw, Trash2, Megaphone, CheckCircle2, AlertTriangle, Ban } from 'lucide-react'

/**
 * formatJSON
 * Pretty print JSON with 2-space indentation.
 */
function formatJSON(input: string): string {
  try {
    return JSON.stringify(JSON.parse(input), null, 2)
  } catch {
    return input
  }
}

/**
 * AdminContentPage
 * Edit and preview content overrides.
 */
const AdminContentPage: React.FC = () => {
  const { content, overlayJSON, saveOverlay, clearOverride, resetToDefault, reload } = useContent()
  const [value, setValue] = React.useState<string>(() => formatJSON(overlayJSON || '{\n  \n}'))
  const [status, setStatus] = React.useState<{ type: 'idle' | 'ok' | 'error'; msg?: string }>({ type: 'idle' })
  const [preview, setPreview] = React.useState<string>('')

  React.useEffect(() => {
    setValue(formatJSON(overlayJSON || '{\n  \n}'))
  }, [overlayJSON])

  const onSave = () => {
    setStatus({ type: 'idle' })
    try {
      // Validate first and normalize
      const normalized = formatJSON(value || '{}')
      JSON.parse(normalized)
      saveOverlay(normalized)
      setValue(normalized)
      setStatus({ type: 'ok', msg: 'Saved. Content updated.' })
    } catch (err: any) {
      setStatus({ type: 'error', msg: err?.message || 'Invalid JSON' })
    }
  }

  const onClear = () => {
    clearOverride()
    setStatus({ type: 'ok', msg: 'Override cleared. Using defaults.' })
  }

  const onReset = () => {
    resetToDefault()
    setValue('{\n  \n}')
    setStatus({ type: 'ok', msg: 'Reset to defaults.' })
  }

  const applyQuickBanner = (tone: 'emerald' | 'amber' | 'red' | 'off') => {
    try {
      const base = overlayJSON ? JSON.parse(overlayJSON) : {}
      const next = { ...(base || {}) }
      if (tone === 'off') {
        next.banner = { enabled: false, message: content.banner.message, tone: content.banner.tone }
      } else {
        next.banner = {
          enabled: true,
          message:
            tone === 'emerald'
              ? 'All systems operational.'
              : tone === 'amber'
              ? 'We are deploying an update. Minor delays may occur.'
              : 'Incident in progress. Some services may be unavailable.',
          tone,
        }
      }
      const json = JSON.stringify(next, null, 2)
      saveOverlay(json)
      setValue(json)
      setStatus({ type: 'ok', msg: 'Banner updated.' })
    } catch {
      // Fall back to direct compose
      const fallback =
        tone === 'off'
          ? '{\n  "banner": { "enabled": false, "message": "Welcome to BetX. All systems operational.", "tone": "emerald" }\n}'
          : `{\n  "banner": { "enabled": true, "message": "${tone === 'emerald' ? 'All systems operational.' : tone === 'amber' ? 'We are deploying an update. Minor delays may occur.' : 'Incident in progress. Some services may be unavailable.'}", "tone": "${tone}" }\n}`
      saveOverlay(fallback)
      setValue(fallback)
      setStatus({ type: 'ok', msg: 'Banner updated.' })
    }
  }

  return (
    <div className="relative min-h-screen text-white">
      <Header />

      <main className="relative">
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-16">
          <SectionBadge badge="Admin" subtitle="Content Manager (Local only)" />

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1.05fr_.95fr] gap-6 items-start">
            {/* Left: Quick actions + Help */}
            <div className="space-y-5">
              {/* Quick Banner */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
                <div className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Megaphone className="h-5 w-5 text-emerald-300" />
                  Announcement Banner
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Button
                    className="h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                    onClick={() => applyQuickBanner('emerald')}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Green
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-transparent h-9 rounded-full border-white/20 text-amber-200 hover:bg-white/10 gap-2"
                    onClick={() => applyQuickBanner('amber')}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Amber
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-transparent h-9 rounded-full border-white/20 text-red-200 hover:bg-white/10 gap-2"
                    onClick={() => applyQuickBanner('red')}
                  >
                    <Info className="h-4 w-4" />
                    Red
                  </Button>
                  <Button
                    variant="outline"
                    className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                    onClick={() => applyQuickBanner('off')}
                  >
                    <Ban className="h-4 w-4" />
                    Disable
                  </Button>
                </div>

                <p className="text-white/60 text-xs mt-3">
                  The banner appears at the top of every page. Use it for announcements like maintenance,
                  product launches, or incidents. You can also customize it via JSON on the right.
                </p>
              </div>

              {/* Help / Schema */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
                <div className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Info className="h-5 w-5 text-emerald-300" />
                  How it works
                </div>
                <ul className="text-sm text-white/80 list-disc pl-5 space-y-2">
                  <li>Edit the JSON override and click Save. Changes take effect instantly.</li>
                  <li>Only the fields you provide are overridden. Others fall back to defaults.</li>
                  <li>Key fields:
                    <pre className="mt-2 bg-white/[.06] border border-white/10 rounded-md p-3 text-xs text-white/80 overflow-auto">
{`{
  "banner": { "enabled": true, "message": "Text", "tone": "emerald|amber|red" },
  "home": {
    "title": { "line1": "The Power Of", "prefix": "Crypto", "highlight": "Gaming" },
    "desc": "Home hero description",
    "cta": { "primaryLabel": "Play Games", "primaryHref": "#/games" }
  }
}`}
                    </pre>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right: JSON Editor */}
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03]">
                <div className="p-5 sm:p-6 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <Save className="h-5 w-5 text-emerald-300" />
                    JSON Overrides
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      className="h-9 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold gap-2"
                      onClick={onSave}
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                      onClick={() => { reload(); setStatus({ type: 'ok', msg: 'Reloaded from storage.' }) }}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Reload
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                      onClick={onClear}
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear
                    </Button>
                    <Button
                      variant="outline"
                      className="bg-transparent h-9 rounded-full border-white/20 text-white/90 hover:bg-white/10 gap-2"
                      onClick={onReset}
                    >
                      Reset
                    </Button>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6">
                  <textarea
                    spellCheck={false}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full min-h-[360px] font-mono text-[13px] leading-5 rounded-xl bg-black/50 border border-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 p-4 text-white"
                    placeholder="{ }"
                    aria-label="JSON overrides"
                  />
                  {status.type !== 'idle' && (
                    <div
                      className={`mt-3 text-sm rounded-lg px-3 py-2 border ${
                        status.type === 'ok'
                          ? 'bg-emerald-500/10 text-emerald-200 border-emerald-400/20'
                          : 'bg-red-500/10 text-red-100 border-red-400/20'
                      }`}
                    >
                      {status.msg}
                    </div>
                  )}
                </div>
              </div>

              {/* Live preview (Banner) */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] p-5 sm:p-6">
                <div className="text-white font-semibold mb-3">Live preview</div>
                <div className="text-sm text-white/70">
                  Open any page in another tab or simply scroll to the top to see the banner update instantly.
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default AdminContentPage

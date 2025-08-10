/**
 * TopBanner
 * -----------------------------------------
 * Global announcement bar driven by SiteContent.banner.
 * Visible on every page (rendered inside RootLayout).
 */

import React from 'react'
import { useContent } from '../content/ContentContext'
import { AlertCircle, CheckCircle2, AlertTriangle, X } from 'lucide-react'

/**
 * toneStyles
 * Visual styles for each tone while keeping good contrast on dark background.
 */
const toneStyles: Record<
  'emerald' | 'amber' | 'red',
  { wrap: string; icon: React.ReactNode }
> = {
  emerald: {
    wrap:
      'bg-emerald-500/10 text-emerald-200 border border-emerald-400/20',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-300" />,
  },
  amber: {
    wrap:
      'bg-amber-500/10 text-amber-100 border border-amber-400/20',
    icon: <AlertTriangle className="h-4 w-4 text-amber-200" />,
  },
  red: {
    wrap:
      'bg-red-500/10 text-red-100 border border-red-400/20',
    icon: <AlertCircle className="h-4 w-4 text-red-200" />,
  },
}

/**
 * TopBanner component
 * Render nothing if disabled.
 */
const TopBanner: React.FC = () => {
  const { content, saveOverlay, overlayJSON } = useContent()
  const { banner } = content

  const [hidden, setHidden] = React.useState(false)

  if (!banner?.enabled || hidden) return null

  const styles = toneStyles[banner.tone] || toneStyles.emerald

  // Dismiss only for current session; does not change stored content
  const onDismiss = () => setHidden(true)

  return (
    <div className="sticky top-0 z-[60] px-4 sm:px-6 lg:px-8 pt-3">
      <div className={`rounded-xl px-3 py-2 text-sm flex items-center justify-between ${styles.wrap}`}>
        <div className="flex items-center gap-2">
          {styles.icon}
          <span className="leading-5">{banner.message}</span>
        </div>
        <button
          aria-label="Dismiss"
          onClick={onDismiss}
          className="inline-flex items-center justify-center h-6 w-6 rounded-md hover:bg-white/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export default TopBanner

/**
 * SectionBadge
 * -----------------------------------------
 * Reusable badge + subtitle header block for sections and pages.
 */

import React from 'react'

/**
 * SectionBadgeProps
 * Props for SectionBadge.
 */
export interface SectionBadgeProps {
  /** Left badge content (usually short text like "Blog", "Support", "404") */
  badge: React.ReactNode
  /** Right subtitle string */
  subtitle: React.ReactNode
  /** Extra className for outer wrapper */
  className?: string
}

/**
 * SectionBadge
 * Renders a pill-like badge with subtitle, matching the site's style.
 */
const SectionBadge: React.FC<SectionBadgeProps> = ({ badge, subtitle, className = '' }) => {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-md bg-white/5 ring-1 ring-white/10 px-2.5 py-1.5 text-xs text-white/80 ${className}`}
    >
      <span className="inline-block rounded-sm bg-emerald-400/90 text-black px-1.5 py-0.5 font-semibold">
        {badge}
      </span>
      <span className="text-white/70">{subtitle}</span>
    </div>
  )
}

export default SectionBadge
/**
 * BrandLogo
 * -----------------------------------------
 * Textual brand logo for the site. Works on various backgrounds.
 */

import React from 'react'

/**
 * BrandLogoProps
 * -----------------------------------------
 * Config for the logo.
 */
export interface BrandLogoProps {
  /** Compact style for narrower space */
  compact?: boolean
  /** Extra className */
  className?: string
}

/**
 * BrandLogo
 * -----------------------------------------
 * "BetX" wordmark with a small gradient "B" badge.
 */
const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* Graphic badge: minimalist "B" with gradient */}
      <span
        aria-hidden
        className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-emerald-400 to-cyan-500 text-black font-bold shadow-[0_0_20px_rgba(16,185,129,.5)]"
      >
        B
      </span>
      {/* Text mark */}
      <span className={`font-semibold tracking-wide ${compact ? 'text-base' : 'text-lg'}`}>
        BetX
      </span>
    </div>
  )
}

export default BrandLogo

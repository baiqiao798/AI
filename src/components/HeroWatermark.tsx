/**
 * HeroWatermark
 * -----------------------------------------------------
 * A faint, slowly-rotating neon watermark that reuses the homepage HeroIllustration.
 * Intended as a subtle background accent for inner pages (e.g., About).
 * Adds prefers-reduced-motion support to disable the slow rotation.
 */

import React from 'react'
import HeroIllustration from './HeroIllustration'

/**
 * HeroWatermarkProps
 * -----------------------------------------------------
 * className: optional extra classes for position/size overrides
 * opacity: control visual strength (0.0 - 1.0), default 0.2
 */
export interface HeroWatermarkProps {
  className?: string
  opacity?: number
}

/**
 * HeroWatermark
 * -----------------------------------------------------
 * Renders the neon illustration with low opacity and a very slow spin.
 * It is pointer-events-none so it never blocks interactions.
 */
const HeroWatermark: React.FC<HeroWatermarkProps> = ({ className, opacity = 0.2 }) => {
  return (
    <div
      className={`pointer-events-none select-none ${className || ''}`}
      aria-hidden
      style={{ opacity }}
    >
      {/* Local keyframes to avoid leaking to global scope */}
      <style>{`
        @keyframes slowspin {
          0% { transform: rotate(0deg) }
          100% { transform: rotate(360deg) }
        }
        @media (prefers-reduced-motion: reduce) {
          .betx-slowspin { animation: none !important; }
        }
      `}</style>

      <div
        className="relative betx-slowspin"
        style={{
          filter: 'drop-shadow(0 0 18px rgba(16,185,129,0.28))',
          animation: 'slowspin 60s linear infinite',
        }}
      >
        <HeroIllustration />
      </div>
    </div>
  )
}

export default HeroWatermark

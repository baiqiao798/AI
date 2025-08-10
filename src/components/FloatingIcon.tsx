/**
 * FloatingIcon
 * -----------------------------------------
 * A softly-glowing circular icon with vertical float animation.
 * Adds prefers-reduced-motion support to disable animations.
 */

import React from 'react'

/**
 * FloatingIconProps
 * Configuration for the floating icon.
 */
export interface FloatingIconProps {
  /** Icon node (e.g., lucide-react icon) */
  icon: React.ReactNode
  /** Positioning class (absolute positioning) */
  className?: string
  /** Float animation duration (seconds) */
  duration?: number
  /** Animation delay (seconds) */
  delay?: number
  /** Outer glow color */
  glowColor?: string
}

/**
 * FloatingIcon
 * Wraps icon with a glowing circle and float animation.
 */
const FloatingIcon: React.FC<FloatingIconProps> = ({
  icon,
  className = '',
  duration = 6,
  delay = 0,
  glowColor = 'rgba(16, 185, 129, 0.5)', // emerald-500
}) => {
  const animationName = 'betx-float-y'

  return (
    <>
      <style>{`
        @keyframes ${animationName} {
          0% { transform: translateY(0) }
          50% { transform: translateY(-12px) }
          100% { transform: translateY(0) }
        }
        .betx-float-anim { animation-name: ${animationName}; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
        @media (prefers-reduced-motion: reduce) {
          .betx-float-anim { animation: none !important; }
        }
      `}</style>
      <div
        className={`pointer-events-none absolute rounded-full p-3 backdrop-blur-sm bg-white/5 border border-white/10 shadow-[0_0_24px] ${className} betx-float-anim`}
        style={{
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          boxShadow: `0 0 24px ${glowColor}`,
        }}
      >
        <div className="text-emerald-300/90">{icon}</div>
      </div>
    </>
  )
}

export default FloatingIcon

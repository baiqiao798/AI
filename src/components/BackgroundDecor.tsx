/**
 * BackgroundDecor
 * -----------------------------------------------------
 * Global background decoration: layered radial gradients + subtle glow.
 * Optional: three emblem bubbles (home page).
 */

import React from 'react'
import { BookOpen, Link2, Rocket } from 'lucide-react'

/**
 * BackgroundDecorProps
 * -----------------------------------------------------
 * showEmblems: whether to render the emblem bubbles
 */
export interface BackgroundDecorProps {
  showEmblems?: boolean
}

/**
 * EmblemBubble
 * -----------------------------------------------------
 * A glowing bubble for an icon.
 */
const EmblemBubble: React.FC<{
  icon: React.ReactNode
  className?: string
}> = ({ icon, className }) => {
  return (
    <div className={`absolute pointer-events-none select-none ${className || ''}`} aria-hidden>
      {/* Glow circle */}
      <div className="relative h-12 w-12 rounded-full bg-emerald-400/10 shadow-[0_0_24px_rgba(16,185,129,0.35)] ring-1 ring-emerald-400/25 backdrop-blur-sm">
        {/* Inner soft glow */}
        <div className="absolute inset-[-14%] rounded-full bg-emerald-400/10 blur-lg" />
        {/* Icon */}
        <div className="relative z-[1] flex h-full w-full items-center justify-center text-emerald-200">
          {icon}
        </div>
      </div>
    </div>
  )
}

/**
 * BackgroundDecor
 * -----------------------------------------------------
 * Absolute-positioned layer inside page container.
 */
const BackgroundDecor: React.FC<BackgroundDecorProps> = ({ showEmblems = false }) => {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      {/* Base dark gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(1200px_600px_at_80%_-20%,rgba(16,185,129,0.18),transparent_60%),radial-gradient(900px_500px_at_-10%_10%,rgba(59,130,246,0.12),transparent_55%),linear-gradient(180deg,#0b0a12,rgba(5,5,9,0.95))]" />

      {/* Center soft glow */}
      <div className="absolute left-1/2 top-[26%] -translate-x-1/2 h-[44vh] w-[70vw] rounded-[999px] bg-emerald-400/10 blur-[64px]" />

      {/* Bottom-right glow */}
      <div className="absolute bottom-[-8%] right-[-6%] h-[42vh] w-[42vw] rounded-full bg-emerald-300/10 blur-[72px]" />

      {/* Optional emblems */}
      {showEmblems && (
        <>
          <EmblemBubble
            icon={<BookOpen className="h-5 w-5" />}
            className="left-6 top-[38%] animate-[float_6s_ease-in-out_infinite]"
          />
          <EmblemBubble
            icon={<Link2 className="h-[18px] w-[18px]" />}
            className="right-[16%] top-[46%] animate-[float_7s_ease-in-out_infinite]"
          />
          <EmblemBubble
            icon={<Rocket className="h-5 w-5" />}
            className="right-[10%] top-[52%] animate-[float_8s_ease-in-out_infinite]"
          />

          {/* Floating keyframes (scoped) */}
          <style>{`
            @keyframes float {
              0%   { transform: translateY(0px); opacity: .95; }
              50%  { transform: translateY(-6px); opacity: 1; }
              100% { transform: translateY(0px); opacity: .95; }
            }
          `}</style>
        </>
      )}
    </div>
  )
}

export default BackgroundDecor

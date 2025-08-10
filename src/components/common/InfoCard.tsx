/**
 * InfoCard
 * -----------------------------------------
 * A small information card with icon, title and description.
 * Used to unify repeated "InfoItem" in pages (Contact/Support).
 */

import React from 'react'

/**
 * InfoCardProps
 * Props for InfoCard.
 */
export interface InfoCardProps {
  /** Leading icon */
  icon: React.ReactNode
  /** Title text */
  title: React.ReactNode
  /** Description node (can be string or node) */
  desc: React.ReactNode
  /** Extra className */
  className?: string
}

/**
 * InfoCard
 * Reusable small info card with consistent styling.
 */
const InfoCard: React.FC<InfoCardProps> = ({ icon, title, desc, className = '' }) => {
  return (
    <div className={`group relative rounded-xl border border-white/10 bg-white/[.03] p-4 hover:bg-white/[.06] transition-colors ${className}`}>
      <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
        {icon}
      </div>
      <div className="text-sm font-semibold text-white">{title}</div>
      <div className="mt-0.5 text-xs text-white/70">{desc}</div>
      {/* Soft outline glow */}
      <div
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ boxShadow: '0 0 0 1px rgba(255,255,255,.12), 0 0 24px rgba(16,185,129,.25)' }}
      />
    </div>
  )
}

export default InfoCard

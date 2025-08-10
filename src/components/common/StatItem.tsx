/**
 * StatItem
 * -----------------------------------------
 * A tiny metric card for showing a number and a label.
 * Consolidated reusable version for use across pages.
 */

import React from 'react'

/**
 * StatItemProps
 * Props for StatItem.
 */
export interface StatItemProps {
  /** Value text (big number) */
  value: string
  /** Label text (small caption) */
  label: string
  /** Extra className */
  className?: string
}

/**
 * StatItem
 * Reusable metric card component.
 */
const StatItem: React.FC<StatItemProps> = ({ value, label, className = '' }) => {
  return (
    <div className={`rounded-xl border border-white/10 bg-white/[.03] p-4 ${className}`}>
      <div className="text-2xl font-extrabold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-white/70">{label}</div>
    </div>
  )
}

export default StatItem

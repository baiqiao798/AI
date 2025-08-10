/**
 * TextAreaField
 * -----------------------------------------
 * Common textarea (dark theme). Supports label, error, and a11y attributes.
 */

import React from 'react'
import { cn } from '../../lib/utils'

/**
 * TextAreaFieldProps
 * -----------------------------------------
 * Props for TextAreaField.
 */
export interface TextAreaFieldProps {
  /** Label text */
  label?: string
  /** name/id */
  name: string
  /** Placeholder */
  placeholder?: string
  /** Current value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Row count */
  rows?: number
  /** Error message */
  error?: string
  /** Extra className */
  className?: string
}

/**
 * TextAreaField
 * -----------------------------------------
 * Styled textarea with error state.
 */
const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  rows = 5,
  error,
  className,
}) => {
  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={name} className="mb-1.5 block text-xs text-white/70">
          {label}
        </label>
      )}
      <div className="relative">
        <textarea
          id={name}
          name={name}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-lg border border-white/10 bg-white/[.04] px-3 py-2 text-sm text-white placeholder-white/40',
            'outline-none ring-0 focus:border-emerald-400/40 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.15)] transition',
            'resize-y min-h-[130px]'
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
        />
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default TextAreaField

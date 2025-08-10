/**
 * TextField
 * -----------------------------------------
 * Common text input (dark theme). Supports leading icon, error text, and a11y attributes.
 */

import React from 'react'
import { cn } from '../../lib/utils'

/**
 * TextFieldProps
 * -----------------------------------------
 * Props for the TextField component.
 */
export interface TextFieldProps {
  /** Label text */
  label?: string
  /** name/id */
  name: string
  /** Input type */
  type?: React.HTMLInputTypeAttribute
  /** Placeholder text */
  placeholder?: string
  /** Current value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
  /** Leading icon */
  icon?: React.ReactNode
  /** Autocomplete attribute */
  autoComplete?: string
  /** Error message */
  error?: string
  /** Max length of input */
  maxLength?: number
  /** Extra className */
  className?: string
}

/**
 * TextField
 * -----------------------------------------
 * A styled input with optional leading icon and error text.
 */
const TextField: React.FC<TextFieldProps> = ({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  icon,
  autoComplete,
  error,
  maxLength,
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
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50">{icon}</span>}
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          className={cn(
            'h-11 w-full rounded-lg border border-white/10 bg-white/[.04] px-3 text-sm text-white placeholder-white/40',
            icon ? 'pl-9' : '',
            'outline-none ring-0 focus:border-emerald-400/40 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.15)] transition'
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

export default TextField

/**
 * cn
 * -----------------------------------------
 * Lightweight class merger (fallback). If the project already provides one, prefer that.
 */

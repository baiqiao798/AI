/**
 * PasswordField
 * -----------------------------------------
 * Common password input with show/hide toggle.
 */

import React from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useTranslation } from 'react-i18next'

/**
 * PasswordFieldProps
 * -----------------------------------------
 * Props for the password input component.
 */
export interface PasswordFieldProps {
  /** Label text */
  label?: string
  /** name/id */
  name: string
  /** Placeholder text */
  placeholder?: string
  /** Current value */
  value: string
  /** Change handler */
  onChange: (value: string) => void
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
 * PasswordField
 * -----------------------------------------
 * Toggleable password input.
 */
const PasswordField: React.FC<PasswordFieldProps> = ({
  label,
  name,
  placeholder,
  value,
  onChange,
  autoComplete,
  error,
  maxLength,
  className,
}) => {
  const [show, setShow] = React.useState(false)
  const { t } = useTranslation()

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label htmlFor={name} className="mb-1.5 block text-xs text-white/70">
          {label}
        </label>
      )}
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/50">
          <Lock className="h-4 w-4" />
        </span>
        <input
          id={name}
          name={name}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          className={cn(
            'h-11 w-full rounded-lg border border-white/10 bg-white/[.04] pl-9 pr-10 text-sm text-white placeholder-white/40',
            'outline-none ring-0 focus:border-emerald-400/40 focus:shadow-[0_0_0_3px_rgba(16,185,129,0.15)] transition'
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/60 hover:text-white hover:bg-white/10 transition"
          aria-label={show ? t('common.hidePassword') : t('common.showPassword')}
          title={show ? t('common.hidePassword') : t('common.showPassword')}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default PasswordField

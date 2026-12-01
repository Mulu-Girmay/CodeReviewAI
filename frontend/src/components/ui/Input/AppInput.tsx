import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { InputProps } from './types'

export function AppInput({
  label,
  helperText,
  error,
  fullWidth = true,
  id,
  className = '',
  required,
  disabled,
  showPasswordToggle = false,
  startIcon,
  endIcon,
  ...props
}: InputProps) {
  const inputId = id ?? props.name
  const [passwordVisible, setPasswordVisible] = useState(false)

  const isPassword = props.type === 'password'
  const canTogglePassword = isPassword && showPasswordToggle

  const inputType = canTogglePassword && passwordVisible ? 'text' : props.type

  return (
    <div className={`relative ${fullWidth ? 'w-full' : 'w-fit'}`}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-text-primary">
          {label}

          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={inputType}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          className={`
            h-10 w-full rounded-md border bg-surface px-3
            text-sm text-text-primary placeholder:text-text-secondary
            outline-none transition-colors
            focus:border-primary
            disabled:cursor-not-allowed disabled:opacity-50
            ${error ? 'border-danger' : 'border-border'}
            ${startIcon ? 'pl-10' : ''}
            ${canTogglePassword && endIcon ? 'pr-16' : canTogglePassword || endIcon ? 'pr-10' : ''}
            ${className}
          `}
        />

        {startIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-text-secondary"
          >
            {startIcon}
          </span>
        )}

        {(endIcon || canTogglePassword) && (
          <div className="absolute inset-y-0 right-2 flex items-center gap-1 text-text-secondary">
            {endIcon && (
              <span aria-hidden="true" className="pointer-events-none flex items-center">
                {endIcon}
              </span>
            )}

            {canTogglePassword && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => setPasswordVisible((visible) => !visible)}
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                aria-pressed={passwordVisible}
                className="
                  flex items-center
                  transition-colors hover:text-text-primary
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                {passwordVisible ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${inputId}-helper`} className="mt-1 text-sm text-text-secondary">
          {helperText}
        </p>
      )}
    </div>
  )
}

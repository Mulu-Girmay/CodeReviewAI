import type { CheckboxProps } from './types'

export function AppCheckbox({
  label,
  helperText,
  error,
  id,
  className = '',
  disabled,
  ...props
}: CheckboxProps) {
  const checkboxId = id ?? props.name

  return (
    <div>
      <div className="flex items-start gap-2">
        <input
          {...props}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${checkboxId}-error` : helperText ? `${checkboxId}-helper` : undefined
          }
          className={`
            mt-1 size-4 shrink-0 cursor-pointer
            accent-primary
            disabled:cursor-not-allowed disabled:opacity-50
            ${className}
          `}
        />

        {label && (
          <label
            htmlFor={checkboxId}
            className={`
              text-sm text-text-primary
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
            `}
          >
            {label}
          </label>
        )}
      </div>

      {error && (
        <p id={`${checkboxId}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${checkboxId}-helper`} className="mt-1 text-sm text-text-secondary">
          {helperText}
        </p>
      )}
    </div>
  )
}

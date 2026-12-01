import type { SelectProps } from './types'

export function AppSelect({
  label,
  helperText,
  error,
  fullWidth = true,
  placeholder = 'Select an option',
  options,
  id,
  className = '',
  required,
  disabled,
  ...props
}: SelectProps) {
  const selectId = id ?? props.name

  return (
    <div className={fullWidth ? 'w-full' : 'w-fit'}>
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-text-primary">
          {label}

          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <select
        {...props}
        id={selectId}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined
        }
        className={`
          h-10 w-full rounded-md border bg-surface px-3
          text-sm text-text-primary
          outline-none transition-colors
          focus:border-primary
          disabled:cursor-not-allowed disabled:opacity-50
          ${error ? 'border-danger' : 'border-border'}
          ${className}
        `}
      >
        <option value="" disabled>
          {placeholder}
        </option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p id={`${selectId}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p id={`${selectId}-helper`} className="mt-1 text-sm text-text-secondary">
          {helperText}
        </p>
      )}
    </div>
  )
}

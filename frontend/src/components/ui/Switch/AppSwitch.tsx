import type { SwitchProps } from './types'

export function AppSwitch({
  label,
  description,
  id,
  disabled,
  className = '',
  ...props
}: SwitchProps) {
  const switchId = id ?? props.name

  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <label htmlFor={switchId} className="block text-sm font-medium text-text-primary">
              {label}
            </label>
          )}

          {description && <p className="mt-0.5 text-sm text-text-secondary">{description}</p>}
        </div>
      )}

      <label
        htmlFor={switchId}
        className={`
          relative inline-flex shrink-0 items-center
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
        `}
      >
        <input
          {...props}
          id={switchId}
          type="checkbox"
          role="switch"
          disabled={disabled}
          className="peer sr-only"
        />

        <span
          aria-hidden="true"
          className={`
            h-6 w-11 rounded-full bg-border
            transition-colors duration-200
            peer-checked:bg-primary
            peer-focus-visible:ring-2
            peer-focus-visible:ring-primary
            peer-focus-visible:ring-offset-2
            peer-focus-visible:ring-offset-background
          `}
        />

        <span
          aria-hidden="true"
          className="
            pointer-events-none absolute left-0.5
            size-5 rounded-full bg-white shadow-sm
            transition-transform duration-200
            peer-checked:translate-x-5
          "
        />
      </label>
    </div>
  )
}

import type { SpinnerProps } from './types'

const sizeStyles = {
  sm: 'size-4 border-2',
  md: 'size-6 border-[3px]',
  lg: 'size-10 border-4',
}

export function AppSpinner({
  size = 'md',
  label = 'Loading...',
  className = '',
  ...props
}: SpinnerProps) {
  return (
    <div role="status" className={`inline-flex items-center gap-2 ${className}`} {...props}>
      <span
        aria-hidden="true"
        className={`
          animate-spin rounded-full
          border-current border-r-transparent
          ${sizeStyles[size]}
        `}
      />

      <span className="sr-only">{label}</span>
    </div>
  )
}

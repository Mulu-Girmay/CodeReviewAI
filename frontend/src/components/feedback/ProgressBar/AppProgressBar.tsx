import type { ProgressBarProps } from './types'

const sizeStyles = {
  sm: 'h-1.5',
  md: 'h-2.5',
}

export function AppProgressBar({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  label = 'Progress',
  className = '',
  ...props
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100
  const percentage = Math.min(100, Math.max(0, (value / safeMax) * 100))

  return (
    <div className={`w-full ${className}`} {...props}>
      {showLabel && (
        <div className="mb-1.5 flex justify-between text-sm">
          <span className="text-text-secondary">{label}</span>
          <span className="font-medium text-text-primary">{Math.round(percentage)}%</span>
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.min(safeMax, Math.max(0, value))}
        className={`w-full overflow-hidden rounded-full bg-border ${sizeStyles[size]}`}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

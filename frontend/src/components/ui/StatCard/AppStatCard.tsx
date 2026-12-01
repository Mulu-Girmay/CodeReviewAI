import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import type { StatCardProps } from './types'

const trendStyles = {
  up: {
    color: 'text-success',
    Icon: ArrowUp,
  },
  down: {
    color: 'text-danger',
    Icon: ArrowDown,
  },
  neutral: {
    color: 'text-text-secondary',
    Icon: Minus,
  },
}

export function AppStatCard({
  title,
  value,
  icon,
  description,
  trend,
  className = '',
  ...props
}: StatCardProps) {
  const trendStyle = trend ? trendStyles[trend.direction] : null
  const TrendIcon = trendStyle?.Icon

  return (
    <div
      className={`
        rounded-lg border border-border
        bg-surface p-5
        ${className}
      `}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-text-secondary">{title}</p>

        {icon && <div className="rounded-md bg-primary/10 p-2 text-primary">{icon}</div>}
      </div>

      <p className="mt-3 text-2xl font-semibold text-text-primary">{value}</p>

      {(description || trend) && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {trendStyle && TrendIcon && (
            <span className={`inline-flex items-center gap-1 ${trendStyle.color}`}>
              <TrendIcon size={14} aria-hidden="true" />
              {trend?.value}
            </span>
          )}

          {description && <span className="text-text-secondary">{description}</span>}
        </div>
      )}
    </div>
  )
}

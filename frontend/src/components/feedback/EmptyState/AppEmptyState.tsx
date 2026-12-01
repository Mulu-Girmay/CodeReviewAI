import type { EmptyStateProps } from './types'

export function AppEmptyState({
  icon,
  title,
  description,
  action,
  className = '',
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        px-6 py-12 text-center
        ${className}
      `}
      {...props}
    >
      {icon && <div className="mb-4 text-text-secondary">{icon}</div>}

      <h3 className="text-lg font-semibold text-text-primary">{title}</h3>

      {description && <p className="mt-2 max-w-md text-sm text-text-secondary">{description}</p>}

      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

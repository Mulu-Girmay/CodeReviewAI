import type { PageHeaderProps } from './types'

export function PageHeader({
  title,
  description,
  action,
  className = '',
  ...props
}: PageHeaderProps) {
  return (
    <section
      className={`
        flex flex-col gap-4
        sm:flex-row sm:items-center sm:justify-between
        ${className}
      `}
      {...props}
    >
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{title}</h1>

        {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </section>
  )
}

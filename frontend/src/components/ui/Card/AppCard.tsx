import type { CardProps } from './types'

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

export function AppCard({
  children,
  padding = 'md',
  bordered = true,
  hoverable = false,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`
        rounded-lg bg-surface
        ${bordered ? 'border border-border' : ''}
        ${paddingStyles[padding]}
        ${hoverable ? 'transition-shadow hover:shadow-md' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}

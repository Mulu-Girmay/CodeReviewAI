import type { TopBarProps } from './types'

export function AppTopBar({ children, actions, className = '', ...props }: TopBarProps) {
  return (
    <header
      className={`
        flex h-16 shrink-0 items-center justify-between
        border-b border-border bg-surface
        px-4 md:px-6
        ${className}
      `}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>

      {actions && <div className="ml-4 flex shrink-0 items-center gap-3">{actions}</div>}
    </header>
  )
}

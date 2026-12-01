import { Code2 } from 'lucide-react'
import { Badge } from '../../ui/Badge/AppBadge'
import type { AuthLayoutProps } from './types'

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <main
      className="
      flex min-h-screen flex-col bg-background px-4 py-6
    "
    >
      <div className="my-auto flex w-full justify-center py-8">
        <section
          className="
            w-full max-w-xl rounded-xl border border-border
            bg-surface px-6 py-7 shadow-lg shadow-black/5 sm:px-7
          "
        >
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md bg-background text-text-primary">
              <Code2 size={19} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-text-primary">CodeLens AI</p>
              <p className="text-xs text-text-secondary">Developer workspace</p>
            </div>
            <Badge size="sm" className="rounded-sm uppercase tracking-wide">
              Auth
            </Badge>
          </div>

          <div className="my-6 border-t border-border" />

          {(title || description) && (
            <div className="mb-6">
              {title && <h1 className="text-lg font-semibold text-text-primary">{title}</h1>}
              {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
            </div>
          )}

          {children}
        </section>
      </div>

      <footer className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-text-secondary">
        <span>© {new Date().getFullYear()} CodeReview AI</span>
        <span>AI-assisted code review workspace</span>
      </footer>
    </main>
  )
}

import type { AuthLayoutProps } from './types'

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <main
      className="
      flex min-h-screen items-center justify-center
      bg-background px-4 py-10
    "
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-primary">CodeReview AI</h1>
          <p className="mt-2 text-sm text-text-secondary">Intelligent code reviews powered by AI</p>
        </div>

        <div
          className="
          rounded-xl border border-border
          bg-surface p-6 shadow-sm sm:p-8
        "
        >
          {title && <h2 className="text-xl font-semibold text-text-primary">{title}</h2>}

          {description && <p className="mt-2 text-sm text-text-secondary">{description}</p>}

          <div className={title || description ? 'mt-6' : ''}>{children}</div>
        </div>
      </div>
    </main>
  )
}

import { ShieldAlert, SearchX, Clock, ServerCrash, WifiOff } from 'lucide-react'

import { AppButton } from '../../ui/Button/AppButton'
import type { ReactNode } from 'react'

export type ErrorPageVariant = '403' | '404' | '429' | '500' | 'offline'

export interface ErrorPageProps {
  variant: ErrorPageVariant
  action?: ReactNode
}

const errorContent = {
  '403': {
    icon: ShieldAlert,
    title: 'Access denied',
    description: "You don't have permission to access this page.",
  },
  '404': {
    icon: SearchX,
    title: 'Page not found',
    description: "The page you're looking for doesn't exist or has moved.",
  },
  '429': {
    icon: Clock,
    title: 'Too many requests',
    description: 'Please wait a moment before trying again.',
  },
  '500': {
    icon: ServerCrash,
    title: 'Something went wrong',
    description: 'An unexpected server error occurred. Please try again.',
  },
  offline: {
    icon: WifiOff,
    title: "You're offline",
    description: 'Check your internet connection and try again.',
  },
}

export function AppErrorPage({ variant, action }: ErrorPageProps) {
  const content = errorContent[variant]
  const Icon = content.icon

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-background text-text-secondary">
        <Icon size={32} aria-hidden="true" />
      </div>

      <h1 className="text-2xl font-bold text-text-primary">{content.title}</h1>

      <p className="mt-2 max-w-md text-sm text-text-secondary">{content.description}</p>

      <div className="mt-6">
        {action ?? <AppButton onClick={() => window.history.back()}>Go back</AppButton>}
      </div>
    </div>
  )
}

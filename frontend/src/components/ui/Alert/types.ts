import type { HTMLAttributes, ReactNode } from 'react'

export type AlertVariant = 'success' | 'warning' | 'danger' | 'info'

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant
  title?: string
  children: ReactNode
  onClose?: () => void
}

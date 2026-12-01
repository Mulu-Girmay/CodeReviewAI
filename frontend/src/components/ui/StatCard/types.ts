import type { ReactNode, HTMLAttributes } from 'react'

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  icon?: ReactNode
  description?: string
  trend?: {
    value: string
    direction: 'up' | 'down' | 'neutral'
  }
}

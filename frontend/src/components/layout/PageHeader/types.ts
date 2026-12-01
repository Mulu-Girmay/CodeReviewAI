import type { ReactNode, HTMLAttributes } from 'react'

export interface PageHeaderProps extends HTMLAttributes<HTMLElement> {
  title: string
  description?: string
  action?: ReactNode
}

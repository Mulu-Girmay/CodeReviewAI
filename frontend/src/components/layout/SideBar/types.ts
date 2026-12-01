import type { HTMLAttributes } from 'react'

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  currentPath?: string
  isAdmin?: boolean
}

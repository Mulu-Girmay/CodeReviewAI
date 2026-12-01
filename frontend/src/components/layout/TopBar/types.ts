import type { ReactNode, HTMLAttributes } from 'react'

export interface TopBarProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode
  actions?: ReactNode
}

import type { ReactNode } from 'react'

export interface TabItem {
  label: string
  value: string
  content: ReactNode
}

export interface TabsProps {
  items: TabItem[]
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
}

import type { ReactNode } from 'react'

export interface AppTableColumn<T> {
  key: keyof T | string
  title: string
  render?: (row: T, index: number) => ReactNode
  hidden?: boolean
  sortable?: boolean
  className?: string
}

export type AppTableSortDirection = 'asc' | 'desc'

export interface AppTableSortConfig {
  key: string
  direction: AppTableSortDirection
}

export interface AppTablePagination {
  page: number
  rowsPerPage: number
  total: number
  onPageChange: (page: number) => void
  onRowsPerPageChange?: (rowsPerPage: number) => void
}

export interface AppTableProps<T> {
  columns: AppTableColumn<T>[]
  data: T[]
  rowKey?: keyof T

  // States
  loading?: boolean
  loadingRowCount?: number
  emptyMessage?: string
  emptyDescription?: string
  emptyIcon?: ReactNode

  // Appearance
  hoverable?: boolean
  dense?: boolean
  bordered?: boolean
  stickyHeader?: boolean
  maxHeight?: string
  className?: string
  ariaLabel?: string

  // Sorting
  sortConfig?: AppTableSortConfig
  onSortChange?: (config: AppTableSortConfig) => void

  // Selection
  selectable?: boolean
  selectedRowKeys?: string[]
  onSelectRow?: (key: string, selected: boolean) => void
  onSelectAll?: (selected: boolean) => void

  // Row click
  onRowClick?: (row: T) => void

  // Pagination
  pagination?: AppTablePagination
  showPagination?: boolean
}

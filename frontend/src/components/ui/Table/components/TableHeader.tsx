import { useEffect, useRef } from 'react'

import type { AppTableColumn, AppTableSortConfig } from '../types'

import { appTableClasses } from '../variants'

interface TableHeaderProps<T> {
  columns: AppTableColumn<T>[]
  selectable?: boolean
  isAllSelected?: boolean
  isSomeSelected?: boolean
  onSelectAll?: (selected: boolean) => void
  sortConfig?: AppTableSortConfig
  onSort?: (key: string) => void
}

export function TableHeader<T>({
  columns,
  selectable,
  isAllSelected = false,
  isSomeSelected = false,
  onSelectAll,
  sortConfig,
  onSort,
}: TableHeaderProps<T>) {
  const checkboxRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = isSomeSelected && !isAllSelected
    }
  }, [isSomeSelected, isAllSelected])

  const visibleColumns = columns.filter((column) => !column.hidden)

  return (
    <thead className={appTableClasses.header}>
      <tr>
        {selectable && (
          <th className="w-12">
            <input
              ref={checkboxRef}
              type="checkbox"
              className="checkbox checkbox-sm"
              checked={isAllSelected}
              aria-label="Select all rows"
              onChange={(event) => onSelectAll?.(event.target.checked)}
            />
          </th>
        )}

        {visibleColumns.map((column) => {
          const key = String(column.key)
          const active = sortConfig?.key === key

          return (
            <th
              key={key}
              className={`${appTableClasses.headerCell} ${column.className ?? ''}`}
              aria-sort={
                active ? (sortConfig?.direction === 'asc' ? 'ascending' : 'descending') : 'none'
              }
            >
              {column.sortable ? (
                <button
                  type="button"
                  onClick={() => onSort?.(key)}
                  className="inline-flex items-center text-[10px] uppercase tracking-wide hover:text-primary"
                >
                  {column.title}
                </button>
              ) : (
                column.title
              )}
            </th>
          )
        })}
      </tr>
    </thead>
  )
}

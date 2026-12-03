import { useMemo } from 'react'

import type { AppTableProps, AppTableSortConfig } from './types'

import { appTableClasses } from './variants'

import { getRowKey } from './utils/getRowKey'
import { useTableSelection } from './utils/useTableSelection'

import { TableHeader } from './components/TableHeader'
import { TableDataRow } from './components/TableDataRow'
import { TableLoadingSkeleton } from './components/TableLoadingState'
import { TableEmptyState } from './components/TableEmptyState'
import { TablePaginationControl } from './components/TablePaginationControl'

export function AppTable<T>({
  columns,
  data,
  rowKey,

  loading = false,
  loadingRowCount = 5,
  emptyMessage,
  emptyDescription,
  emptyIcon,

  hoverable = true,
  dense = false,
  bordered = false,
  stickyHeader = false,
  maxHeight,
  className = '',
  ariaLabel = 'Data table',

  sortConfig,
  onSortChange,

  selectable = false,
  selectedRowKeys = [],
  onSelectRow,
  onSelectAll,

  onRowClick,

  pagination,
  showPagination = true,
}: AppTableProps<T>) {
  const visibleColumns = useMemo(() => columns.filter((column) => !column.hidden), [columns])

  const rowKeys = useMemo(
    () => data.map((row, index) => getRowKey(row, rowKey, index)),
    [data, rowKey],
  )

  const { isAllSelected, isSomeSelected, isSelected } = useTableSelection({
    rowKeys,
    selectedRowKeys,
  })

  const handleSort = (key: string) => {
    if (!onSortChange) return

    const direction: AppTableSortConfig['direction'] =
      sortConfig?.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'

    onSortChange({ key, direction })
  }

  const handleSelectAll = (selected: boolean) => {
    onSelectAll?.(selected)

    if (!onSelectAll) {
      rowKeys.forEach((key) => onSelectRow?.(key, selected))
    }
  }

  const totalColumns = visibleColumns.length + (selectable ? 1 : 0)

  return (
    <div className={`${appTableClasses.container} ${className}`}>
      <div
        className={[appTableClasses.scrollContainer, stickyHeader ? 'overflow-y-auto' : ''].join(
          ' ',
        )}
        style={maxHeight ? { maxHeight } : undefined}
      >
        <table
          className={[
            appTableClasses.table,
            bordered
              ? 'border-collapse [&_th]:border [&_td]:border [&_th]:border-border [&_td]:border-border'
              : '',
          ].join(' ')}
          aria-label={ariaLabel}
        >
          <TableHeader
            columns={columns}
            selectable={selectable}
            isAllSelected={isAllSelected}
            isSomeSelected={isSomeSelected}
            onSelectAll={handleSelectAll}
            sortConfig={sortConfig}
            onSort={handleSort}
          />

          {loading ? (
            <TableLoadingSkeleton
              columns={visibleColumns.length}
              rows={loadingRowCount}
              selectable={selectable}
            />
          ) : data.length === 0 ? (
            <TableEmptyState
              colSpan={totalColumns}
              message={emptyMessage}
              description={emptyDescription}
              icon={emptyIcon}
            />
          ) : (
            <tbody className={appTableClasses.body}>
              {data.map((row, index) => {
                const key = rowKeys[index]

                return (
                  <TableDataRow
                    key={key}
                    row={row}
                    index={index}
                    rowKey={key}
                    columns={columns}
                    selectable={selectable}
                    selected={isSelected(key)}
                    onSelectRow={onSelectRow}
                    onRowClick={onRowClick}
                    hoverable={hoverable}
                    dense={dense}
                  />
                )
              })}
            </tbody>
          )}
        </table>
      </div>

      {pagination && showPagination && <TablePaginationControl pagination={pagination} />}
    </div>
  )
}

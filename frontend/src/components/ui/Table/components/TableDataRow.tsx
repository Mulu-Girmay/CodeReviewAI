import type { AppTableColumn } from '../types'
import { appTableClasses } from '../variants'

interface TableDataRowProps<T> {
  row: T
  index: number
  rowKey: string
  columns: AppTableColumn<T>[]
  selectable?: boolean
  selected?: boolean
  onSelectRow?: (key: string, selected: boolean) => void
  onRowClick?: (row: T) => void
  hoverable?: boolean
  dense?: boolean
}

export function TableDataRow<T>({
  row,
  index,
  rowKey,
  columns,
  selectable,
  selected = false,
  onSelectRow,
  onRowClick,
  hoverable,
  dense,
}: TableDataRowProps<T>) {
  const visibleColumns = columns.filter((column) => !column.hidden)

  return (
    <tr
      className={[
        appTableClasses.row,
        hoverable ? appTableClasses.hoverableRow : '',
        selected ? 'bg-primary/5' : '',
        onRowClick ? 'cursor-pointer' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={() => onRowClick?.(row)}
    >
      {selectable && (
        <td
          className={dense ? appTableClasses.denseCell : appTableClasses.normalCell}
          onClick={(event) => event.stopPropagation()}
        >
          <input
            type="checkbox"
            className="checkbox checkbox-sm"
            checked={selected}
            aria-label={`Select row ${rowKey}`}
            onChange={(event) => onSelectRow?.(rowKey, event.target.checked)}
          />
        </td>
      )}

      {visibleColumns.map((column) => {
        const key = String(column.key)

        const value = (row as Record<string, unknown>)[key]

        return (
          <td
            key={key}
            className={[
              appTableClasses.cell,
              dense ? appTableClasses.denseCell : appTableClasses.normalCell,
              column.className ?? '',
            ].join(' ')}
          >
            {column.render
              ? column.render(row, index)
              : value !== undefined && value !== null
                ? String(value)
                : '-'}
          </td>
        )
      })}
    </tr>
  )
}

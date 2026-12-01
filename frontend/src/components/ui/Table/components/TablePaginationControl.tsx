import type { AppTablePagination } from '../types'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface TablePaginationControlProps {
  pagination: AppTablePagination
}

export function TablePaginationControl({ pagination }: TablePaginationControlProps) {
  const { page, rowsPerPage, total, onPageChange, onRowsPerPageChange } = pagination

  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage))
  const start = total === 0 ? 0 : page * rowsPerPage + 1
  const end = Math.min((page + 1) * rowsPerPage, total)

  return (
    <div className="flex items-center justify-between gap-2 border-t border-base-300 px-3 py-2.5 text-xs">
      <div className="hidden items-center gap-2 text-base-content/60 sm:flex">
        <span>Showing</span>
        <span>{start}</span>
        <span>to</span>
        <span>{end}</span>
        <span>of</span>
        <span>{total}</span>
      </div>

      <div className="ml-auto flex items-center gap-2 text-base-content/60">
        <select
          className="select select-ghost select-xs min-h-7 h-7 border-0 px-2"
          value={rowsPerPage}
          onChange={(event) => onRowsPerPageChange?.(Number(event.target.value))}
          disabled={!onRowsPerPageChange}
        >
          {[5, 10, 25, 50].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-xs btn-ghost btn-square"
          aria-label="Previous page"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
        </button>

        <button
          type="button"
          className="btn btn-xs btn-ghost btn-square"
          aria-label="Next page"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

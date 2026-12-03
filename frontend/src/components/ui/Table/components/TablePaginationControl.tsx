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
    <div className="flex flex-col gap-2 border-t border-border bg-surface px-4 py-2.5 text-xs text-text-secondary sm:flex-row sm:items-center sm:justify-between">
      <span>
        Showing {start} to {end} of {total} items
      </span>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <select
          aria-label="Rows per page"
          className="h-7 rounded border border-border bg-surface px-2 text-xs text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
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

        <span className="whitespace-nowrap" aria-live="polite">
          {start}-{end} of {total}
        </span>

        <button
          type="button"
          className="inline-flex size-7 items-center justify-center rounded text-text-secondary transition-colors hover:bg-sidebar-background hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
        </button>

        <button
          type="button"
          className="inline-flex size-7 items-center justify-center rounded text-text-secondary transition-colors hover:bg-sidebar-background hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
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

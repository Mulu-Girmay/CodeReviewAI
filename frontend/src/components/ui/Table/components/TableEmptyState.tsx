import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

interface TableEmptyStateProps {
  colSpan: number
  message?: string
  description?: string
  icon?: ReactNode
}

export function TableEmptyState({
  colSpan,
  message = 'No data available',
  description = 'There are no records to display.',
  icon,
}: TableEmptyStateProps) {
  return (
    <tbody>
      <tr>
        <td colSpan={colSpan} className="py-14 text-center">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="rounded-full bg-sidebar-background p-4 text-text-secondary">
              {icon ?? <Inbox size={28} />}
            </div>

            <div>
              <h3 className="font-semibold text-text-primary">{message}</h3>

              <p className="mt-1 text-sm text-text-secondary">{description}</p>
            </div>
          </div>
        </td>
      </tr>
    </tbody>
  )
}

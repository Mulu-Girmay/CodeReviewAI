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
            <div className="rounded-full bg-base-200 p-4 text-base-content/60">
              {icon ?? <Inbox size={28} />}
            </div>

            <div>
              <h3 className="font-semibold text-base-content">{message}</h3>

              <p className="mt-1 text-sm text-base-content/60">{description}</p>
            </div>
          </div>
        </td>
      </tr>
    </tbody>
  )
}

interface TableLoadingSkeletonProps {
  columns: number
  rows?: number
  selectable?: boolean
}

export function TableLoadingSkeleton({ columns, rows = 5, selectable }: TableLoadingSkeletonProps) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {selectable && (
            <td>
              <div className="skeleton h-4 w-4" />
            </td>
          )}

          {Array.from({ length: columns }).map((_, columnIndex) => (
            <td key={columnIndex}>
              <div className={`skeleton h-4 ${columnIndex === 0 ? 'w-3/4' : 'w-1/2'}`} />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}

export function getRowKey<T>(row: T, rowKey: keyof T | undefined, index: number): string {
  if (rowKey && row[rowKey] !== undefined && row[rowKey] !== null) {
    return String(row[rowKey])
  }

  if (
    typeof row === 'object' &&
    row !== null &&
    'id' in row &&
    row.id !== undefined &&
    row.id !== null
  ) {
    return String(row.id)
  }

  return String(index)
}

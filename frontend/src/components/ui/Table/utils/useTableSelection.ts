import { useMemo } from 'react'

interface UseTableSelectionProps {
  rowKeys: string[]
  selectedRowKeys?: string[]
}

export function useTableSelection({ rowKeys, selectedRowKeys = [] }: UseTableSelectionProps) {
  const selectedSet = useMemo(() => new Set(selectedRowKeys), [selectedRowKeys])

  const isAllSelected = rowKeys.length > 0 && rowKeys.every((key) => selectedSet.has(key))

  const isSomeSelected = rowKeys.some((key) => selectedSet.has(key))

  const isSelected = (key: string) => selectedSet.has(key)

  return {
    isAllSelected,
    isSomeSelected,
    isSelected,
  }
}

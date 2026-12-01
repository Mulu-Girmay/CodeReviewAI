export const appTableClasses = {
  container: [
    'w-full',
    'overflow-hidden',
    'rounded-lg',
    'border',
    'border-base-300',
    'bg-base-100',
  ].join(' '),

  scrollContainer: 'w-full overflow-x-auto',

  table: 'table w-full',

  header: 'bg-base-100',

  headerCell:
    'font-semibold text-[10px] uppercase tracking-wide text-base-content/60 whitespace-nowrap',

  body: 'divide-y divide-base-300',

  row: 'transition-colors',

  hoverableRow: 'hover:bg-base-200/50',

  cell: 'text-sm text-base-content',

  denseCell: 'px-3 py-2.5',

  normalCell: 'py-4 px-4',
}

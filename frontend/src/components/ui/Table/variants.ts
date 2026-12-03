export const appTableClasses = {
  container: [
    'w-full',
    'overflow-hidden',
    'rounded-md',
    'border',
    'border-border',
    'bg-surface',
  ].join(' '),

  scrollContainer: 'w-full overflow-x-auto',

  table: 'w-full min-w-full border-separate border-spacing-0 text-left',

  header: 'bg-sidebar-background',

  headerCell:
    'whitespace-nowrap px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-text-secondary',

  body: 'divide-y divide-border',

  row: 'bg-surface transition-colors',

  hoverableRow: 'hover:bg-sidebar-background',

  cell: 'align-middle text-sm text-text-primary',

  denseCell: 'px-4 py-2.5',

  normalCell: 'px-4 py-3',
}

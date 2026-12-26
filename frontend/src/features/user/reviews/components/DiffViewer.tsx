import { useMemo } from 'react'
import { diffLines, type Change } from 'diff'
import { HighlightedCode } from './highlightLine'

interface DiffViewerProps {
  original: string
  revised: string
  language?: string
  /**
   * How many unchanged lines to show above/below each changed region before
   * collapsing the rest into an ellipsis row. Defaults to 3.
   */
  contextLines?: number
}

type DiffRow =
  | { kind: 'added'; line: string; number: number }
  | { kind: 'removed'; line: string; number: number }
  | { kind: 'unchanged'; line: string; originalLine: number; revisedLine: number }
  | { kind: 'collapsed'; count: number }

function buildRows(changes: Change[], contextLines: number): DiffRow[] {
  // 1. Expand Change objects into flat line-level tuples.
  type FlatLine = { kind: 'added' | 'removed' | 'unchanged'; text: string }
  const flat: FlatLine[] = []

  for (const change of changes) {
    const lines = change.value.split('\n')
    // The diff library ends strings with a trailing newline; drop the empty last element.
    if (lines.at(-1) === '') lines.pop()
    const kind: FlatLine['kind'] = change.added ? 'added' : change.removed ? 'removed' : 'unchanged'
    for (const text of lines) {
      flat.push({ kind, text })
    }
  }

  // 2. Determine which unchanged line indices are "near" a change.
  const changed = new Set<number>()
  flat.forEach((line, index) => {
    if (line.kind !== 'unchanged') changed.add(index)
  })

  const visible = new Set<number>()
  for (const index of changed) {
    for (let offset = -contextLines; offset <= contextLines; offset += 1) {
      const neighbour = index + offset
      if (neighbour >= 0 && neighbour < flat.length) {
        visible.add(neighbour)
      }
    }
  }

  // 3. Build rows with running line counters and collapsed gaps.
  const rows: DiffRow[] = []
  let originalLine = 1
  let revisedLine = 1
  let collapsedCount = 0

  const flushCollapsed = () => {
    if (collapsedCount > 0) {
      rows.push({ kind: 'collapsed', count: collapsedCount })
      collapsedCount = 0
    }
  }

  flat.forEach((line, index) => {
    if (!visible.has(index) && line.kind === 'unchanged') {
      collapsedCount += 1
      originalLine += 1
      revisedLine += 1
      return
    }

    flushCollapsed()

    if (line.kind === 'removed') {
      rows.push({ kind: 'removed', line: line.text, number: originalLine })
      originalLine += 1
    } else if (line.kind === 'added') {
      rows.push({ kind: 'added', line: line.text, number: revisedLine })
      revisedLine += 1
    } else {
      rows.push({ kind: 'unchanged', line: line.text, originalLine, revisedLine })
      originalLine += 1
      revisedLine += 1
    }
  })

  flushCollapsed()
  return rows
}

function gutterLabel(row: DiffRow): string {
  if (row.kind === 'added') return `+${row.number}`
  if (row.kind === 'removed') return `-${row.number}`
  if (row.kind === 'unchanged') return `${row.revisedLine}`
  return '…'
}

const rowClass: Record<DiffRow['kind'], string> = {
  added: 'bg-green-50 dark:bg-green-950',
  removed: 'bg-red-50 dark:bg-red-950',
  unchanged: '',
  collapsed: 'bg-background',
}

const lineClass: Record<DiffRow['kind'], string> = {
  added: 'text-green-800 dark:text-green-300',
  removed: 'text-red-800 dark:text-red-300',
  unchanged: 'text-text-primary',
  collapsed: 'text-text-secondary',
}

const signClass: Record<DiffRow['kind'], string> = {
  added: 'text-green-600 dark:text-green-400 select-none',
  removed: 'text-red-600 dark:text-red-400 select-none',
  unchanged: 'select-none opacity-0',
  collapsed: 'select-none',
}

function rowSign(kind: DiffRow['kind']): string {
  if (kind === 'added') return '+'
  if (kind === 'removed') return '-'
  if (kind === 'collapsed') return ''
  return ' '
}

export function DiffViewer({ original, revised, language, contextLines = 3 }: DiffViewerProps) {
  const rows = useMemo(() => {
    const changes = diffLines(original, revised)
    return buildRows(changes, contextLines)
  }, [original, revised, contextLines])

  const hasChanges = rows.some((r) => r.kind === 'added' || r.kind === 'removed')

  if (!hasChanges) {
    return <p className="px-3 py-2 text-xs text-text-secondary">No differences found.</p>
  }

  return (
    <div
      role="region"
      aria-label="Diff between original and fixed code"
      className="overflow-x-auto rounded-lg border border-border bg-surface font-mono text-xs leading-6"
    >
      <table className="w-full border-collapse">
        <tbody>
          {rows.map((row, index) => {
            if (row.kind === 'collapsed') {
              return (
                <tr key={index} className={rowClass.collapsed}>
                  <td
                    aria-hidden="true"
                    className="w-10 select-none border-r border-border bg-neutral-50 px-2 py-0.5 text-right text-text-secondary dark:bg-neutral-900"
                  >
                    …
                  </td>
                  <td className="px-3 py-0.5 text-text-secondary">
                    {row.count} unchanged {row.count === 1 ? 'line' : 'lines'} hidden
                  </td>
                </tr>
              )
            }

            return (
              <tr key={index} className={rowClass[row.kind]}>
                <td
                  aria-hidden="true"
                  className="w-10 select-none border-r border-border bg-neutral-50 px-2 py-0.5 text-right text-text-secondary dark:bg-neutral-900"
                >
                  {gutterLabel(row)}
                </td>
                <td className={`whitespace-pre px-3 py-0.5 ${lineClass[row.kind]}`}>
                  <span className={signClass[row.kind]}>{rowSign(row.kind)} </span>
                  <HighlightedCode line={row.line} language={language} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

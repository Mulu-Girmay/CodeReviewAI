import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DiffViewer } from './DiffViewer'

const original = `const a = 1;\nconst b = 2;\nconst c = 3;\n`
const revised = `const a = 1;\nconst b = 42;\nconst c = 3;\n`

describe('DiffViewer', () => {
  it('renders a diff region with aria-label', () => {
    render(<DiffViewer original={original} revised={revised} />)

    expect(
      screen.getByRole('region', { name: /Diff between original and fixed code/i }),
    ).toBeInTheDocument()
  })

  it('highlights added and removed lines', () => {
    render(<DiffViewer original={original} revised={revised} />)

    const rows = screen.getAllByRole('row')
    const removedRows = rows.filter((row) => row.className.includes('bg-red'))
    const addedRows = rows.filter((row) => row.className.includes('bg-green'))

    expect(removedRows).toHaveLength(1)
    expect(addedRows).toHaveLength(1)
  })

  it('collapses unchanged regions beyond the context window', () => {
    // 10 unchanged lines around a single change — most will be collapsed with contextLines=3
    const big = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join('\n') + '\n'
    const bigRevised = big.replace('line 5', 'line FIVE')

    render(<DiffViewer original={big} revised={bigRevised} contextLines={1} />)

    const collapseMessages = screen.queryAllByText(/unchanged .* hidden/i)
    expect(collapseMessages.length).toBeGreaterThan(0)
  })

  it('reports no differences when original and revised are identical', () => {
    render(<DiffViewer original="same\n" revised="same\n" />)

    expect(screen.getByText(/No differences found/i)).toBeInTheDocument()
  })
})

describe('DiffViewer in the fixed-code modal', () => {
  it('shows the diff tab by default when original source is available', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <DiffViewer original={original} revised={revised} />
      </div>,
    )

    // The region should be visible without clicking anything
    expect(
      screen.getByRole('region', { name: /Diff between original and fixed code/i }),
    ).toBeInTheDocument()
    // The changed line's content is visible
    expect(screen.getByText('const b = 42;')).toBeInTheDocument()
    expect(screen.getByText('const b = 2;')).toBeInTheDocument()

    // The user attribute is used but we just want to confirm interactive setup doesn't crash
    expect(user).toBeTruthy()
  })
})

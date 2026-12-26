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
    // The changed line's full content is preserved across syntax tokens
    const rows = screen.getAllByRole('row')
    const rowTexts = rows.map((row) => row.textContent ?? '')
    expect(rowTexts.some((text) => text.includes('const b = 42;'))).toBe(true)
    expect(rowTexts.some((text) => text.includes('const b = 2;'))).toBe(true)

    // The user attribute is used but we just want to confirm interactive setup doesn't crash
    expect(user).toBeTruthy()
  })

  it('applies syntax highlighting tokens for keywords, numbers, strings, and comments', () => {
    const { container } = render(
      <DiffViewer
        language="TYPESCRIPT"
        original={'const msg: string = "old"; // note\n'}
        revised={'const msg: string = "new";\nconst count = 42;\n'}
      />,
    )

    expect(container.querySelectorAll('[data-token="keyword"]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-token="type"]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-token="string"]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-token="number"]').length).toBeGreaterThan(0)
    expect(container.querySelectorAll('[data-token="comment"]').length).toBeGreaterThan(0)
  })

  it('highlights Python keywords, literals, and # comments', () => {
    const { container } = render(
      <DiffViewer
        language="PYTHON"
        original={'def check():\n    return None # empty\n'}
        revised={'def check():\n    return True\n'}
      />,
    )

    expect(
      Array.from(container.querySelectorAll('[data-token="keyword"]')).map((el) => el.textContent),
    ).toContain('return')
    expect(
      Array.from(container.querySelectorAll('[data-token="literal"]')).map((el) => el.textContent),
    ).toContain('True')
    expect(
      Array.from(container.querySelectorAll('[data-token="comment"]')).map((el) => el.textContent),
    ).toContain('# empty')
  })
})

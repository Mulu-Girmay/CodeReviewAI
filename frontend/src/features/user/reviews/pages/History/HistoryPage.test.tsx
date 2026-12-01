import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HistoryPage } from './HistoryPage'

const { getReviewsMock } = vi.hoisted(() => ({
  getReviewsMock: vi.fn(),
}))

vi.mock('../../api/reviewApi', () => ({
  useGetReviewsQuery: getReviewsMock,
}))

const reviews = [
  {
    id: 'review-1',
    inputType: 'FILE_UPLOAD' as const,
    fileName: 'src/auth.ts',
    programmingLanguage: 'TYPESCRIPT' as const,
    status: 'COMPLETED' as const,
    lineCount: 48,
    summary: 'Updated authentication flow.',
    startedAt: null,
    finishedAt: null,
    createdAt: '2026-11-30T12:00:00.000Z',
    updatedAt: '2026-11-30T12:00:00.000Z',
  },
  {
    id: 'review-2',
    inputType: 'PASTE' as const,
    fileName: null,
    programmingLanguage: 'PYTHON' as const,
    status: 'FAILED' as const,
    lineCount: 12,
    summary: null,
    startedAt: null,
    finishedAt: null,
    createdAt: '2026-11-29T12:00:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  },
]

function renderPage() {
  return render(
    <MemoryRouter>
      <HistoryPage />
    </MemoryRouter>,
  )
}

describe('HistoryPage', () => {
  beforeEach(() => {
    getReviewsMock.mockReset()
    getReviewsMock.mockReturnValue({
      data: {
        message: 'Reviews retrieved successfully',
        data: {
          reviews,
          pagination: { page: 1, limit: 10, total: 25, totalPages: 3 },
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })
  })

  it('shows review history with links to review details', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Review history' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /src\/auth\.ts/ })).toHaveAttribute(
      'href',
      '/reviews/review-1',
    )
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0)
    expect(screen.getByText('25 total')).toBeInTheDocument()
  })

  it('filters the current page by search text', async () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Search this page'), {
      target: { value: 'src/auth.ts' },
    })

    expect(screen.getByRole('link', { name: /src\/auth\.ts/ })).toBeInTheDocument()
    expect(screen.queryByText('Pasted code')).not.toBeInTheDocument()
  })

  it('requests a selected status and paginates through the API results', async () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: 'FAILED' },
    })

    await waitFor(() => {
      expect(getReviewsMock).toHaveBeenLastCalledWith({
        page: 1,
        limit: 10,
        status: 'FAILED',
      })
    })

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))

    await waitFor(() => {
      expect(getReviewsMock).toHaveBeenLastCalledWith({
        page: 2,
        limit: 10,
        status: 'FAILED',
      })
    })
  })
})

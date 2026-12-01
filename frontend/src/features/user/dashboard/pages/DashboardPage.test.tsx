import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardPage } from './DashboardPage'

const { useGetReviewsQueryMock } = vi.hoisted(() => ({
  useGetReviewsQueryMock: vi.fn(),
}))

vi.mock('../../../../app/store/hooks', () => ({
  useAppSelector: () => ({ name: 'Alex Morgan' }),
}))

vi.mock('../../reviews/api/reviewApi', () => ({
  useGetReviewsQuery: useGetReviewsQueryMock,
}))

const review = {
  id: 'review-1',
  inputType: 'FILE_UPLOAD' as const,
  fileName: 'src/auth.ts',
  programmingLanguage: 'TYPESCRIPT' as const,
  status: 'COMPLETED' as const,
  lineCount: 142,
  summary: 'Review completed successfully',
  startedAt: '2026-12-01T10:00:00.000Z',
  finishedAt: '2026-12-01T10:01:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:01:00.000Z',
}

describe('DashboardPage', () => {
  beforeEach(() => {
    useGetReviewsQueryMock.mockReset()
    useGetReviewsQueryMock.mockReturnValue({
      data: {
        message: 'Reviews retrieved successfully',
        data: {
          reviews: [review],
          pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })
  })

  it('shows the signed-in user and review overview using reusable dashboard components', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Welcome back, Alex' })).toBeInTheDocument()
    expect(screen.getByText('Total reviews')).toBeInTheDocument()
    expect(screen.getByText('Top language')).toBeInTheDocument()
    expect(screen.getByText('src/auth.ts')).toBeInTheDocument()
    expect(screen.getByText('Review completed successfully')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Full history/ })).toHaveAttribute('href', '/reviews')
  })

  it('filters recent reviews by search query and language', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByRole('textbox', { name: 'Search reviews' }), 'not-found')
    expect(screen.getByText('No matching reviews')).toBeInTheDocument()

    await user.clear(screen.getByRole('textbox', { name: 'Search reviews' }))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Filter by language' }), 'PYTHON')
    expect(screen.getByText('No matching reviews')).toBeInTheDocument()
  })
})

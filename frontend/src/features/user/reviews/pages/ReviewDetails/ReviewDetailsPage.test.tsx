import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ReviewDetailsPage } from './ReviewDetailsPage'

const { getReviewMock, getReviewStateMock, retryReviewMock, deleteReviewMock } = vi.hoisted(() => ({
  getReviewMock: vi.fn(),
  getReviewStateMock: vi.fn(),
  retryReviewMock: vi.fn(),
  deleteReviewMock: vi.fn(),
}))

vi.mock('../../api/reviewApi', () => ({
  useGetReviewQuery: getReviewMock,
  reviewApi: {
    endpoints: {
      getReview: {
        useQueryState: getReviewStateMock,
      },
    },
  },
  useRetryReviewMutation: () => [retryReviewMock, { isLoading: false }],
  useDeleteReviewMutation: () => [deleteReviewMock, { isLoading: false }],
}))

const review = {
  id: 'review-123',
  inputType: 'FILE_UPLOAD' as const,
  fileName: 'src/auth.ts',
  programmingLanguage: 'TYPESCRIPT' as const,
  status: 'COMPLETED' as const,
  lineCount: 3,
  summary: 'One potential security issue was found.',
  attemptCount: 1,
  provider: 'Test provider',
  model: 'test-model',
  failureReason: null,
  failureMessage: null,
  startedAt: '2026-12-01T10:00:00.000Z',
  finishedAt: '2026-12-01T10:01:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:01:00.000Z',
  expiresAt: '2027-01-01T10:00:00.000Z',
  source: { sourceCode: 'const first = 1;\nconst second = 2;\nconst third = 3;' },
  findings: [
    {
      id: 'finding-1',
      category: 'SECURITY' as const,
      severity: 'HIGH' as const,
      title: 'Potential SQL injection',
      description: 'Untrusted input is used to construct a query.',
      explanation: 'Parameterized queries avoid treating input as executable SQL.',
      lineStart: 2,
      lineEnd: 2,
      locationUnverified: false,
      recommendation: 'Use parameterized queries.',
      suggestedCode: 'query("SELECT ?", [value])',
      createdAt: '2026-12-01T10:01:00.000Z',
    },
  ],
  statusHistory: [
    {
      id: 'transition-1',
      previousStatus: null,
      newStatus: 'PENDING' as const,
      reason: 'Review submitted',
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: 'transition-2',
      previousStatus: 'PENDING' as const,
      newStatus: 'COMPLETED' as const,
      reason: null,
      createdAt: '2026-12-01T10:01:00.000Z',
    },
  ],
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/reviews/review-123']}>
      <Routes>
        <Route path="/reviews/:reviewId" element={<ReviewDetailsPage />} />
        <Route path="/reviews" element={<p>Review history</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ReviewDetailsPage', () => {
  beforeEach(() => {
    getReviewMock.mockReset()
    getReviewStateMock.mockReset()
    retryReviewMock.mockReset()
    deleteReviewMock.mockReset()
    getReviewMock.mockReturnValue({
      data: { message: 'Review retrieved successfully', data: review },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })
    getReviewStateMock.mockReturnValue({ data: { data: review } })
    retryReviewMock.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    deleteReviewMock.mockReturnValue({ unwrap: () => Promise.resolve({}) })
  })

  it('shows review status, findings, submitted source, and status history', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'src/auth.ts' })).toBeInTheDocument()
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0)
    expect(screen.getByText('Potential SQL injection')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Reviewed source code' })).toHaveValue(
      review.source.sourceCode,
    )
    expect(screen.getByText('Review submitted')).toBeInTheDocument()
    expect(getReviewMock).toHaveBeenCalledWith(
      'review-123',
      expect.objectContaining({ pollingInterval: 0 }),
    )
  })

  it('keeps refreshing while the review is still processing', () => {
    getReviewStateMock.mockReturnValue({
      data: { data: { ...review, status: 'PROCESSING' } },
    })
    getReviewMock.mockReturnValue({
      data: { message: 'Review retrieved successfully', data: { ...review, status: 'PROCESSING' } },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })

    renderPage()

    expect(getReviewMock).toHaveBeenCalledWith(
      'review-123',
      expect.objectContaining({ pollingInterval: 2500 }),
    )
  })

  it('filters findings by their text', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByRole('textbox', { name: 'Search findings' }), 'not present')

    expect(screen.queryByText('Potential SQL injection')).not.toBeInTheDocument()
    expect(screen.getByText('No findings in this filter')).toBeInTheDocument()
  })

  it('shows the delete confirmation before deleting a review', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.getByRole('dialog', { name: 'Delete this review?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete review' }))

    expect(await screen.findByText('Review history')).toBeInTheDocument()
    expect(deleteReviewMock).toHaveBeenCalledWith('review-123')
  })
})

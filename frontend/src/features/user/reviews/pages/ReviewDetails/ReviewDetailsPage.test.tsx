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
  fixedCode: 'const first = 1;\nconst second = 2;\nconst safe = query("SELECT ?", [value]);',
  attemptCount: 1,
  reused: false,
  explanationLevel: 'standard' as const,
  provider: 'Test provider',
  model: 'test-model',
  promptVersion: 'code-review-v2-rag',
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
        <Route path="/new-review" element={<p>New review editor</p>} />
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

  it('collapses status history when completed, opens fixed code modal on click, and provides clipboard actions', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    const readTextMock = vi.fn().mockResolvedValue('pasted fixed snippet')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock, readText: readTextMock },
    })

    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'src/auth.ts' })).toBeInTheDocument()
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0)
    expect(screen.getByText('Potential SQL injection')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Reviewed source code' })).toHaveValue(
      review.source.sourceCode,
    )

    // Status history is collapsed by default when COMPLETED and expands on toggle
    const historyToggle = screen.getByRole('button', { name: /Review status history/i })
    expect(historyToggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Review submitted')).not.toBeInTheDocument()
    await user.click(historyToggle)
    expect(historyToggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Review submitted')).toBeInTheDocument()

    // Fixed code is hidden at top until clicked, then pops up in a modal with diff + full tabs
    expect(screen.queryByRole('textbox', { name: 'Fixed source code' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /View fixed code/i }))
    // Modal opens on the diff tab by default
    expect(
      screen.getByRole('region', { name: /Diff between original and fixed code/i }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('textbox', { name: 'Fixed source code' })).not.toBeInTheDocument()

    // Switch to the full revised tab
    await user.click(screen.getByRole('button', { name: /Full revised/i }))
    expect(screen.getByRole('textbox', { name: 'Fixed source code' })).toBeInTheDocument()

    // 3-vertical-dots menu is on the full tab
    await user.click(screen.getByRole('button', { name: 'Fixed code actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Cut' }))
    expect(writeTextMock).toHaveBeenCalledWith(review.fixedCode)
    expect(screen.getByRole('textbox', { name: 'Fixed source code' })).toHaveValue('')

    await user.click(screen.getByRole('button', { name: 'Fixed code actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Paste' }))
    expect(screen.getByRole('textbox', { name: 'Fixed source code' })).toHaveValue(
      'pasted fixed snippet',
    )

    // Issues list also has Copy icon and 3-vertical-dots menu
    await user.click(screen.getByRole('button', { name: 'Actions for Potential SQL injection' }))
    expect(screen.getByRole('menuitem', { name: 'Copy' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Cut' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Paste' })).toBeInTheDocument()

    expect(getReviewMock).toHaveBeenCalledWith(
      'review-123',
      expect.objectContaining({ pollingInterval: 0 }),
    )
  })

  it('marks reused reviews with a visible note in the status card', () => {
    getReviewStateMock.mockReturnValue({
      data: { data: { ...review, reused: true } },
    })
    getReviewMock.mockReturnValue({
      data: {
        message: 'Review retrieved successfully',
        data: { ...review, reused: true },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })

    renderPage()

    expect(screen.getByText('Reused earlier result')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Re-run review/i })).toBeDisabled()
  })

  it('shows a beginner mode badge when the review was analysed in beginner mode', () => {
    getReviewStateMock.mockReturnValue({
      data: { data: { ...review, explanationLevel: 'beginner' } },
    })
    getReviewMock.mockReturnValue({
      data: {
        message: 'Review retrieved successfully',
        data: { ...review, explanationLevel: 'beginner' },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })

    renderPage()

    expect(screen.getByText('Beginner mode')).toBeInTheDocument()
  })

  it('keeps refreshing and leaves status history expanded while processing', () => {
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

    expect(screen.getByRole('button', { name: /Review status history/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(getReviewMock).toHaveBeenCalledWith(
      'review-123',
      expect.objectContaining({ pollingInterval: 2500 }),
    )
  })

  it('hides findings search and exposes fixed-code download in the header', () => {
    renderPage()

    expect(screen.queryByRole('textbox', { name: 'Search findings' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Download fixed code' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'Copy fixed code' })).not.toBeInTheDocument()
  })

  it('shows the delete confirmation from the source code actions menu', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Source code actions' }))
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Refresh' })).toBeDisabled()
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(screen.getByRole('dialog', { name: 'Delete this review?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Delete review' }))

    expect(await screen.findByText('Review history')).toBeInTheDocument()
    expect(deleteReviewMock).toHaveBeenCalledWith('review-123')
  })

  it('navigates to the new review page from the New review button and applies dark:text-black', async () => {
    const user = userEvent.setup()
    renderPage()

    const newReviewButton = screen.getByRole('button', { name: 'New review' })
    expect(newReviewButton).toHaveClass('dark:text-black')

    await user.click(newReviewButton)
    expect(await screen.findByText('New review editor')).toBeInTheDocument()
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NewReviewPage } from './NewReview'

const { createReviewMock, getReviewMock, getUsageMock } = vi.hoisted(() => ({
  createReviewMock: vi.fn(),
  getReviewMock: vi.fn(),
  getUsageMock: vi.fn(),
}))

vi.mock('../../api/reviewApi', () => ({
  useCreateReviewMutation: () => [createReviewMock, { isLoading: false }],
  useGetReviewQuery: getReviewMock,
  useGetUserReviewUsageQuery: getUsageMock,
}))

describe('NewReviewPage', () => {
  beforeEach(() => {
    localStorage.removeItem('default-review-language')
    createReviewMock.mockReset()
    getReviewMock.mockReset()
    getUsageMock.mockReset()
    getReviewMock.mockReturnValue({ data: undefined })
    getUsageMock.mockReturnValue({ data: undefined })
    createReviewMock.mockReturnValue({
      unwrap: () =>
        Promise.resolve({ message: 'Review created successfully', data: { id: 'review-1' } }),
    })
  })

  function renderPage(initialEntry = '/new-review') {
    return render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="*" element={<NewReviewPage />} />
          <Route path="/reviews/:reviewId" element={<p>Review details</p>} />
        </Routes>
      </MemoryRouter>,
    )
  }

  it('shows source validation and does not submit empty code', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Analyze code' }))

    expect(await screen.findByText('Source code cannot be empty')).toBeInTheDocument()
    expect(createReviewMock).not.toHaveBeenCalled()
  })

  it('uses the saved default review language', () => {
    localStorage.setItem('default-review-language', 'PYTHON')
    renderPage()

    expect(screen.getByLabelText(/Target language/)).toHaveValue('PYTHON')
  })

  it('submits valid pasted source code', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByRole('textbox', { name: 'Source code' }), 'const answer = 42;')
    await user.click(screen.getByRole('button', { name: 'Analyze code' }))

    expect(await screen.findByText('Review details')).toBeInTheDocument()
    expect(createReviewMock).toHaveBeenCalledWith({
      inputType: 'PASTE',
      programmingLanguage: 'TYPESCRIPT',
      explanationLevel: 'standard',
      sourceCode: 'const answer = 42;',
    })
  })

  it('reads and submits an uploaded source file', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('tab', { name: 'Upload file' }))
    await user.upload(
      screen.getByLabelText('Upload a source file'),
      new File(['print("hello")'], 'main.py', { type: 'text/plain' }),
    )
    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: 'Source code' })).toHaveValue('print("hello")')
    })
    await user.click(screen.getByRole('button', { name: 'Analyze code' }))

    expect(await screen.findByText('Review details')).toBeInTheDocument()
    expect(createReviewMock).toHaveBeenCalledWith({
      inputType: 'FILE_UPLOAD',
      fileName: 'main.py',
      programmingLanguage: 'TYPESCRIPT',
      explanationLevel: 'standard',
      sourceCode: 'print("hello")',
    })
  })

  it('supports copy, cut, and paste from the source code 3-vertical-dots menu', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    const readTextMock = vi.fn().mockResolvedValue('const pasted = true;')
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock, readText: readTextMock },
    })

    renderPage()

    await user.click(screen.getByRole('button', { name: 'Source code actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Paste' }))
    expect(screen.getByRole('textbox', { name: 'Source code' })).toHaveValue('const pasted = true;')

    await user.click(screen.getByRole('button', { name: 'Source code actions' }))
    await user.click(screen.getByRole('menuitem', { name: 'Cut' }))
    expect(writeTextMock).toHaveBeenCalledWith('const pasted = true;')
    expect(screen.getByRole('textbox', { name: 'Source code' })).toHaveValue('')
  })

  it('shows how many reviews were used today against the daily limit', () => {
    getUsageMock.mockReturnValue({
      data: {
        message: 'Usage retrieved successfully',
        data: {
          date: '2026-12-21',
          used: 3,
          limit: 20,
          unlimited: false,
          inputTokens: 1200,
          outputTokens: 310,
        },
      },
    })

    renderPage()

    expect(screen.getByText('3 of 20 reviews used today')).toBeInTheDocument()
  })

  it('shows an unbounded usage note when no daily limit is configured', () => {
    getUsageMock.mockReturnValue({
      data: {
        message: 'Usage retrieved successfully',
        data: {
          date: '2026-12-21',
          used: 3,
          limit: 0,
          unlimited: true,
          inputTokens: 1200,
          outputTokens: 310,
        },
      },
    })

    renderPage()

    expect(screen.getByText('3 reviews used today (no daily limit)')).toBeInTheDocument()
  })

  it('shows the backend daily-limit message when submission is rate limited', async () => {
    const user = userEvent.setup()
    createReviewMock.mockReturnValue({
      unwrap: () =>
        Promise.reject({
          status: 429,
          data: {
            message:
              'Daily review limit reached (20 reviews per 24 hours). Please try again later.',
          },
        }),
    })

    renderPage()

    await user.type(screen.getByRole('textbox', { name: 'Source code' }), 'const blocked = true;')
    await user.click(screen.getByRole('button', { name: 'Analyze code' }))

    expect(
      await screen.findByText(
        'Daily review limit reached (20 reviews per 24 hours). Please try again later.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText('Review details')).not.toBeInTheDocument()
  })

  it('toggles beginner mode on and submits with beginner explanationLevel', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('switch', { name: /Beginner mode/i }))
    await user.type(screen.getByRole('textbox', { name: 'Source code' }), 'const x = 1;')
    await user.click(screen.getByRole('button', { name: 'Analyze code' }))

    expect(await screen.findByText('Review details')).toBeInTheDocument()
    expect(createReviewMock).toHaveBeenCalledWith(
      expect.objectContaining({ explanationLevel: 'beginner' }),
    )
  })

  it('pre-fills source code and language when editing an existing review', () => {
    getReviewMock.mockReturnValue({
      data: {
        data: {
          id: 'review-1',
          programmingLanguage: 'PYTHON',
          source: { sourceCode: 'print("edit me")' },
        },
      },
    })

    renderPage('/new-review?edit=review-1')

    expect(screen.getByLabelText(/Target language/)).toHaveValue('PYTHON')
    expect(screen.getByRole('textbox', { name: 'Source code' })).toHaveValue('print("edit me")')
  })
})

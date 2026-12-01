import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NewReviewPage } from './NewReview'

const { createReviewMock } = vi.hoisted(() => ({
  createReviewMock: vi.fn(),
}))

vi.mock('../../api/reviewApi', () => ({
  useCreateReviewMutation: () => [createReviewMock, { isLoading: false }],
}))

describe('NewReviewPage', () => {
  beforeEach(() => {
    localStorage.removeItem('default-review-language')
    createReviewMock.mockReset()
    createReviewMock.mockReturnValue({
      unwrap: () =>
        Promise.resolve({ message: 'Review created successfully', data: { id: 'review-1' } }),
    })
  })

  function renderPage() {
    return render(
      <MemoryRouter>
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
      sourceCode: 'print("hello")',
    })
  })
})

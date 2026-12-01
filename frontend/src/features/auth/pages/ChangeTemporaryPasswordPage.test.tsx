import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../store/authSlice'
import { ChangeTemporaryPasswordPage } from './ChangeTemporaryPasswordPage'

const { changePasswordMock } = vi.hoisted(() => ({
  changePasswordMock: vi.fn(),
}))

vi.mock('../api/authApi', () => ({
  useChangePasswordMutation: () => [changePasswordMock, { isLoading: false }],
}))

function renderPage() {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
  })

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/change-password']}>
        <ChangeTemporaryPasswordPage />
      </MemoryRouter>
    </Provider>,
  )
}

describe('ChangeTemporaryPasswordPage', () => {
  beforeEach(() => {
    changePasswordMock.mockReset()
    changePasswordMock.mockReturnValue({
      unwrap: () => Promise.resolve({ message: 'Password changed successfully', data: null }),
    })
  })

  it('submits the temporary password and a confirmed replacement', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Temporary password'), 'TemporaryPassword123')
    await user.type(screen.getByLabelText('New password'), 'PermanentPassword123')
    await user.type(screen.getByLabelText('Confirm new password'), 'PermanentPassword123')
    await user.click(screen.getByRole('button', { name: 'Change password' }))

    await waitFor(() => {
      expect(changePasswordMock).toHaveBeenCalledWith({
        currentPassword: 'TemporaryPassword123',
        newPassword: 'PermanentPassword123',
      })
    })
  })

  it('does not submit when the replacement passwords do not match', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText('Temporary password'), 'TemporaryPassword123')
    await user.type(screen.getByLabelText('New password'), 'PermanentPassword123')
    await user.type(screen.getByLabelText('Confirm new password'), 'DifferentPassword123')
    await user.click(screen.getByRole('button', { name: 'Change password' }))

    expect(changePasswordMock).not.toHaveBeenCalled()
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument()
  })
})

import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../../../auth/store/authSlice'
import { AccountSection } from './AccountPage'

const { getMeMock, changePasswordMock } = vi.hoisted(() => ({
  getMeMock: vi.fn(),
  changePasswordMock: vi.fn(),
}))

vi.mock('../../../auth/api/authApi', () => ({
  useGetMeQuery: getMeMock,
  useChangePasswordMutation: () => [changePasswordMock, { isLoading: false }],
}))

const account = {
  id: 'user-1',
  name: 'Taylor User',
  email: 'taylor@example.com',
  role: 'DEVELOPER' as const,
  status: 'ACTIVE' as const,
  createdAt: '2025-01-15T00:00:00.000Z',
  lastLoginAt: '2025-02-01T12:30:00.000Z',
}

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: account,
        isAuthenticated: true,
        isInitialized: true,
      },
    },
  })

  return render(
    <Provider store={store}>
      <AccountSection />
    </Provider>,
  )
}

describe('AccountPage', () => {
  beforeEach(() => {
    getMeMock.mockReset()
    changePasswordMock.mockReset()
    getMeMock.mockReturnValue({ data: { data: account }, isLoading: false, isError: false })
    changePasswordMock.mockReturnValue({ unwrap: () => Promise.resolve({ data: null }) })
  })

  it('shows profile details and account security settings', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Taylor User' })).toBeInTheDocument()
    expect(screen.getAllByText('taylor@example.com')).toHaveLength(2)
    expect(screen.getByText('developer')).toBeInTheDocument()
    expect(screen.getByText('active')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Change password' })).toBeInTheDocument()
  })

  it('changes the password only when confirmation matches', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.type(screen.getByLabelText(/Current password/), 'CurrentPassword123')
    await user.type(screen.getByLabelText(/New password/), 'UpdatedPassword123')
    await user.type(screen.getByLabelText(/Confirm new password/), 'UpdatedPassword123')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    await waitFor(() => {
      expect(changePasswordMock).toHaveBeenCalledWith({
        currentPassword: 'CurrentPassword123',
        newPassword: 'UpdatedPassword123',
      })
    })
    expect(await screen.findByText('Your password has been changed.')).toBeInTheDocument()
  })
})

import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../../../auth/store/authSlice'
import { AccountSection } from './AccountPage'

const { getMeMock, updateProfileMock, changePasswordMock } = vi.hoisted(() => ({
  getMeMock: vi.fn(),
  updateProfileMock: vi.fn(),
  changePasswordMock: vi.fn(),
}))

vi.mock('../../../auth/api/authApi', () => ({
  useGetMeQuery: getMeMock,
  useUpdateProfileMutation: () => [updateProfileMock, { isLoading: false }],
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
    updateProfileMock.mockReset()
    changePasswordMock.mockReset()
    getMeMock.mockReturnValue({ data: { data: account }, isLoading: false, isError: false })
    updateProfileMock.mockReturnValue({
      unwrap: () => Promise.resolve({ data: { ...account, name: 'Taylor Updated' } }),
    })
    changePasswordMock.mockReturnValue({ unwrap: () => Promise.resolve({ data: null }) })
  })

  it('shows profile details and account security settings', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Taylor User' })).toBeInTheDocument()
    expect(screen.getByDisplayValue('Taylor User')).toBeInTheDocument()
    expect(screen.getByDisplayValue('taylor@example.com')).toBeInTheDocument()
    expect(screen.getByText('developer')).toBeInTheDocument()
    expect(screen.getByText('active')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Change password' })).toBeInTheDocument()
  })

  it('saves an updated profile name', async () => {
    const user = userEvent.setup()
    renderPage()

    const nameField = screen.getByLabelText(/Full name/)
    await user.clear(nameField)
    await user.type(nameField, 'Taylor Updated')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))

    await waitFor(() => {
      expect(updateProfileMock).toHaveBeenCalledWith({ name: 'Taylor Updated' })
    })
    expect(await screen.findByText('Your profile has been updated.')).toBeInTheDocument()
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

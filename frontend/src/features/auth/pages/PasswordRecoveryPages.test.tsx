import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { ResetPasswordPage } from './ResetPasswordPage'

const { forgotPasswordMock, resetPasswordMock } = vi.hoisted(() => ({
  forgotPasswordMock: vi.fn(),
  resetPasswordMock: vi.fn(),
}))

vi.mock('../api/authApi', () => ({
  useForgotPasswordMutation: () => [forgotPasswordMock, { isLoading: false }],
  useResetPasswordMutation: () => [resetPasswordMock, { isLoading: false }],
}))

describe('Password recovery pages', () => {
  beforeEach(() => {
    forgotPasswordMock.mockReset()
    resetPasswordMock.mockReset()
    forgotPasswordMock.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          message: 'If an eligible account exists, a password reset email will be sent.',
        }),
    })
    resetPasswordMock.mockReturnValue({
      unwrap: () => Promise.resolve({ message: 'Password has been reset successfully' }),
    })
  })

  it('requests a password reset link for the entered email', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))

    await waitFor(() => {
      expect(forgotPasswordMock).toHaveBeenCalledWith({ email: 'alex@example.com' })
    })
    expect(
      await screen.findByText(
        'If an eligible account exists, a password reset email will be sent.',
      ),
    ).toBeInTheDocument()
  })

  it('resets the password with the email token after confirming the password', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/reset-password?token=reset-token']}>
        <ResetPasswordPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('New password'), 'NewSecure123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'NewSecure123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    await waitFor(() => {
      expect(resetPasswordMock).toHaveBeenCalledWith({
        token: 'reset-token',
        password: 'NewSecure123!',
      })
    })
    expect(await screen.findByText('Password has been reset successfully')).toBeInTheDocument()
  })

  it('does not send the reset request when the passwords do not match', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/reset-password?token=reset-token']}>
        <ResetPasswordPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('New password'), 'NewSecure123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'Different123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))

    expect(resetPasswordMock).not.toHaveBeenCalled()
    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument()
  })
})

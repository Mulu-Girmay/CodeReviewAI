import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { VerificationPage } from './VerifcationPage'

const { verifyEmailMock, resendVerificationEmailMock } = vi.hoisted(() => ({
  verifyEmailMock: vi.fn(),
  resendVerificationEmailMock: vi.fn(),
}))

vi.mock('../api/authApi', () => ({
  useVerifyEmailMutation: () => [verifyEmailMock, { isLoading: false }],
  useResendVerificationEmailMutation: () => [resendVerificationEmailMock, { isLoading: false }],
}))

describe('VerificationPage', () => {
  beforeEach(() => {
    verifyEmailMock.mockReset()
    resendVerificationEmailMock.mockReset()
    verifyEmailMock.mockReturnValue({
      unwrap: () => Promise.resolve({ message: 'Email verified successfully' }),
    })
    resendVerificationEmailMock.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          message: 'If an eligible account exists, a verification email will be sent.',
        }),
    })
  })

  it('resends a verification email to the registration address', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/verify-email', state: { email: 'alex@example.com' } }]}
      >
        <VerificationPage />
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Email address')).toHaveValue('alex@example.com')
    await user.click(screen.getByRole('button', { name: 'Resend verification email' }))

    await waitFor(() => {
      expect(resendVerificationEmailMock).toHaveBeenCalledWith({ email: 'alex@example.com' })
    })
    expect(
      await screen.findByText('If an eligible account exists, a verification email will be sent.'),
    ).toBeInTheDocument()
  })

  it('verifies a token from the email link', async () => {
    render(
      <MemoryRouter initialEntries={['/verify-email?token=valid-token']}>
        <VerificationPage />
      </MemoryRouter>,
    )

    await waitFor(() => {
      expect(verifyEmailMock).toHaveBeenCalledWith({ token: 'valid-token' })
    })
    expect(
      await screen.findByText('Your email address has been verified successfully.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })

  it('offers resend when a verification token is invalid or expired', async () => {
    verifyEmailMock.mockReturnValue({
      unwrap: () => Promise.reject({ data: { message: 'Invalid or expired verification token' } }),
    })

    render(
      <MemoryRouter initialEntries={['/verify-email?token=expired-token']}>
        <VerificationPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Invalid or expired verification token')).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Resend verification email' })).toBeInTheDocument()
  })
})

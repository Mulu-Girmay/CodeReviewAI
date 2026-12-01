import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RegistrationPage } from './RegistrationPage'

const { registerMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
}))

vi.mock('../api/authApi', () => ({
  useRegisterMutation: () => [registerMock, { isLoading: false }],
}))

describe('RegistrationPage', () => {
  beforeEach(() => {
    registerMock.mockReset()
    registerMock.mockReturnValue({
      unwrap: () => Promise.resolve({ data: { message: 'Registration successful' } }),
    })
  })

  it('shows Zod validation errors and does not submit incomplete registration data', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/verify-email" element={<p>Verification page for your new account.</p>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Name must contain at least 2 characters.')).toBeInTheDocument()
    expect(registerMock).not.toHaveBeenCalled()
  })

  it('opens the email verification page after successful registration', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegistrationPage />} />
          <Route path="/verify-email" element={<p>Verification page for your new account.</p>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Full name'), 'Alex Chen')
    await user.type(screen.getByLabelText('Email'), 'alex@example.com')
    await user.type(screen.getByLabelText('Password'), 'Secure123!')
    await user.type(screen.getByLabelText('Confirm password'), 'Secure123!')
    await user.click(screen.getByRole('checkbox', { name: /consent to code submitted/i }))
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Verification page for your new account.')).toBeInTheDocument()
    expect(registerMock).toHaveBeenCalledWith({
      name: 'Alex Chen',
      email: 'alex@example.com',
      password: 'Secure123!',
    })
  })
})

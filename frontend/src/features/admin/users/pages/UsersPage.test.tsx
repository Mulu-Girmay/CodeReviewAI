import { configureStore } from '@reduxjs/toolkit'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../../../auth/store/authSlice'
import { UsersPage } from './UsersPage'

const { getUsersMock, createUserMock, updateStatusMock } = vi.hoisted(() => ({
  getUsersMock: vi.fn(),
  createUserMock: vi.fn(),
  updateStatusMock: vi.fn(),
}))

vi.mock('../../api/adminApi', () => ({
  useGetAdminUsersQuery: getUsersMock,
  useCreateAdminUserMutation: () => [createUserMock, { isLoading: false }],
  useUpdateAdminUserStatusMutation: () => [updateStatusMock, { isLoading: false }],
}))

const currentAdmin = {
  id: 'admin-1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'ADMINISTRATOR' as const,
  status: 'ACTIVE' as const,
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: null,
  _count: { reviews: 1 },
}

const developer = {
  ...currentAdmin,
  id: 'developer-1',
  name: 'Dev User',
  email: 'dev@example.com',
  role: 'DEVELOPER' as const,
  emailVerifiedAt: null,
  lastLoginAt: '2026-11-30T12:00:00.000Z',
  _count: { reviews: 4 },
}

const stats = {
  totalUsers: 2,
  activeUsers: 2,
  pendingUsers: 0,
  disabledUsers: 0,
  totalReviews: 5,
}

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: currentAdmin,
        isAuthenticated: true,
        isInitialized: true,
      },
    },
  })

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </Provider>,
  )
}

describe('UsersPage', () => {
  beforeEach(() => {
    getUsersMock.mockReset()
    createUserMock.mockReset()
    updateStatusMock.mockReset()
    getUsersMock.mockReturnValue({
      data: {
        message: 'Users retrieved successfully',
        data: {
          users: [developer, currentAdmin],
          total: 2,
          page: 1,
          limit: 10,
          stats,
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })
    createUserMock.mockReturnValue({ unwrap: () => Promise.resolve({ message: 'Created' }) })
    updateStatusMock.mockReturnValue({ unwrap: () => Promise.resolve({ message: 'Updated' }) })
  })

  it('shows user permissions and backend-provided overview counts', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Users & permissions' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create user' })).toBeInTheDocument()
    expect(screen.getByText('dev@example.com')).toBeInTheDocument()
    expect(screen.getByText('Pending')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'User overview' })).getByText('5'),
    ).toBeInTheDocument()
  })

  it('creates a user with the selected role and temporary password', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Create user' }))
    const dialog = screen.getByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Full name/), 'New Developer')
    await user.type(within(dialog).getByLabelText(/Email address/), 'new@example.com')
    await user.type(within(dialog).getByLabelText(/Temporary password/), 'TemporaryPass123')
    await user.selectOptions(within(dialog).getByLabelText(/Role/), 'DEVELOPER')
    await user.click(within(dialog).getByRole('button', { name: 'Create user' }))

    await waitFor(() => {
      expect(createUserMock).toHaveBeenCalledWith({
        name: 'New Developer',
        email: 'new@example.com',
        temporaryPassword: 'TemporaryPass123',
        role: 'DEVELOPER',
      })
    })
    expect(await screen.findByText('Invitation sent to new@example.com.')).toBeInTheDocument()
  })

  it('confirms before disabling another user', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Disable' }))
    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Dev User will no longer be able to sign in.',
    )
    await user.click(screen.getByRole('button', { name: 'Disable user' }))

    await waitFor(() => {
      expect(updateStatusMock).toHaveBeenCalledWith({
        userId: 'developer-1',
        status: 'DISABLED',
      })
    })
  })
})

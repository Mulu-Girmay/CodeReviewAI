import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import authReducer from '../../features/auth/store/authSlice'
import uiReducer from '../store/uiSlice'
import { routes } from './router'

vi.mock('../../features/user/reviews/api/reviewApi', () => ({
  useGetReviewsQuery: () => ({
    data: {
      message: 'Reviews retrieved successfully',
      data: {
        reviews: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useGetReviewQuery: () => ({ data: undefined }),
  useCreateReviewMutation: () => [vi.fn(), { isLoading: false }],
  useGetUserReviewUsageQuery: () => ({ data: undefined }),
  useDeleteReviewMutation: () => [vi.fn(), { isLoading: false }],
}))

vi.mock('../../features/admin/api/adminApi', () => ({
  useGetAdminUsersQuery: () => ({
    data: {
      message: 'Users retrieved successfully',
      data: {
        users: [],
        total: 0,
        page: 1,
        limit: 10,
        stats: {
          totalUsers: 0,
          activeUsers: 0,
          disabledUsers: 0,
          totalReviews: 0,
        },
      },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
  useCreateAdminUserMutation: () => [vi.fn(), { isLoading: false }],
  useUpdateAdminUserStatusMutation: () => [vi.fn(), { isLoading: false }],
  useGetAuditLogsQuery: () => ({
    data: {
      message: 'Audit logs retrieved successfully',
      data: {
        logs: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
    },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}))

function renderWithAuth(
  initialEntry: string,
  isAuthenticated: boolean,
  role: 'DEVELOPER' | 'ADMINISTRATOR' = 'DEVELOPER',
) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
    },
    preloadedState: {
      auth: {
        user: isAuthenticated
          ? {
              id: '1',
              name: 'Test User',
              email: 'test@example.com',
              role,
            }
          : null,
        isAuthenticated,
        isInitialized: true,
      },
    },
  })

  const router = createMemoryRouter(routes, {
    initialEntries: [initialEntry],
  })

  return render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )
}

describe('Application routes', () => {
  it('renders the login page', () => {
    renderWithAuth('/login', false)

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveAttribute('autocomplete', 'email')
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
  })

  it('renders the register page', () => {
    renderWithAuth('/register', false)

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: /consent to code submitted/i })).toBeInTheDocument()
  })

  it('renders the forgot-password page', () => {
    renderWithAuth('/forgot-password', false)

    expect(screen.getByRole('heading', { name: 'Forgot your password?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send reset link' })).toBeInTheDocument()
  })

  it('renders the reset-password page from a reset link', () => {
    renderWithAuth('/reset-password?token=test-token', false)

    expect(screen.getByRole('heading', { name: 'Reset your password' })).toBeInTheDocument()
    expect(screen.getByLabelText('New password')).toBeInTheDocument()
    expect(screen.getByLabelText('Confirm new password')).toBeInTheDocument()
  })

  it('allows authenticated users to access the dashboard', () => {
    renderWithAuth('/dashboard', true)

    expect(screen.getByRole('heading', { name: 'Welcome back, Test' })).toBeInTheDocument()
  })

  it.each([
    ['/new-review', 'New Code Review'],
    ['/history', 'Review history'],
  ])('renders the %s page', (path, title) => {
    renderWithAuth(path, true)

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
  })

  it.each([
    ['/users', 'Users & permissions'],
    ['/audit-log', 'System audit log'],
  ])('renders the administrator-only %s page', (path, title) => {
    renderWithAuth(path, true, 'ADMINISTRATOR')

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
  })

  it('prevents developers from accessing administrator-only placeholder pages', () => {
    renderWithAuth('/users', true)

    expect(screen.getByRole('heading', { name: 'Unauthorized' })).toBeInTheDocument()
  })

  it('redirects unauthenticated users to login', () => {
    renderWithAuth('/dashboard', false)

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('renders the not found page for unknown routes', () => {
    renderWithAuth('/some-unknown-page', false)

    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
  })
})

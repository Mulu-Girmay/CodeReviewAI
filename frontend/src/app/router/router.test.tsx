import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import authReducer from '../../features/auth/store/authSlice'
import { routes } from './router'

function renderWithAuth(initialEntry: string, isAuthenticated: boolean) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState: {
      auth: {
        user: isAuthenticated
          ? {
              id: '1',
              name: 'Test User',
              email: 'test@example.com',
              role: 'DEVELOPER' as const,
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

    expect(screen.getByRole('heading', { name: 'Login Page' })).toBeInTheDocument()
  })

  it('renders the register page', () => {
    renderWithAuth('/register', false)

    expect(screen.getByRole('heading', { name: 'Register Page' })).toBeInTheDocument()
  })

  it('allows authenticated users to access the dashboard', () => {
    renderWithAuth('/dashboard', true)

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })

  it('redirects unauthenticated users to login', () => {
    renderWithAuth('/dashboard', false)

    expect(screen.getByRole('heading', { name: 'Login Page' })).toBeInTheDocument()
  })

  it('renders the not found page for unknown routes', () => {
    renderWithAuth('/some-unknown-page', false)

    expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument()
  })
})

import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import authReducer from '../../features/auth/store/authSlice'
import { ProtectedRoute } from './ProtectedRoute'

function renderWithAuth(isAuthenticated: boolean, mustChangePassword = false) {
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
              mustChangePassword,
            }
          : null,
        isAuthenticated,
        isInitialized: true,
      },
    },
  })

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route path="/change-password" element={<h1>Change Password Page</h1>} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('ProtectedRoute', () => {
  it('allows authenticated users to access protected pages', () => {
    renderWithAuth(true)

    expect(screen.getByRole('heading', { name: 'Dashboard Page' })).toBeInTheDocument()
  })

  it('redirects unauthenticated users to login', () => {
    renderWithAuth(false)

    expect(screen.getByRole('heading', { name: 'Login Page' })).toBeInTheDocument()
  })

  it('forces authenticated users with temporary passwords to change them first', () => {
    renderWithAuth(true, true)

    expect(screen.getByRole('heading', { name: 'Change Password Page' })).toBeInTheDocument()
  })
})

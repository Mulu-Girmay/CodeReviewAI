import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import authReducer from '../../features/auth/store/authSlice'
import { RoleGuard } from './RoleGuard'

import type { UserRole } from '../../features/auth/types/auth.types'

function renderWithRole(userRole: UserRole, allowedRoles: UserRole[]) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
    },
    preloadedState: {
      auth: {
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
          role: userRole,
        },
        isAuthenticated: true,
        isInitialized: true,
      },
    },
  })

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/unauthorized" element={<h1>Unauthorized Page</h1>} />

          <Route element={<RoleGuard allowedRoles={allowedRoles} />}>
            <Route path="/admin" element={<h1>Admin Dashboard</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('RoleGuard', () => {
  it('allows users with an authorized role', () => {
    renderWithRole('ADMINISTRATOR', ['ADMINISTRATOR'])

    expect(screen.getByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument()
  })

  it('redirects users with an unauthorized role', () => {
    renderWithRole('DEVELOPER', ['ADMINISTRATOR'])

    expect(screen.getByRole('heading', { name: 'Unauthorized Page' })).toBeInTheDocument()
  })

  it('allows developers when developer access is permitted', () => {
    renderWithRole('DEVELOPER', ['DEVELOPER'])

    expect(screen.getByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument()
  })
})

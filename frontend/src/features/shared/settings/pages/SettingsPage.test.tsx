import { configureStore } from '@reduxjs/toolkit'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../../../auth/store/authSlice'
import uiReducer from '../../../../app/store/uiSlice'
import { SettingsPage } from './SettingsPage'

const { getMeMock } = vi.hoisted(() => ({
  getMeMock: vi.fn(),
}))

vi.mock('../../../auth/api/authApi', () => ({
  useGetMeQuery: getMeMock,
  useUpdateProfileMutation: () => [vi.fn(), { isLoading: false }],
  useChangePasswordMutation: () => [vi.fn(), { isLoading: false }],
}))

function renderPage() {
  const store = configureStore({
    reducer: { auth: authReducer, ui: uiReducer },
  })

  return {
    ...render(
      <Provider store={store}>
        <SettingsPage />
      </Provider>,
    ),
    store,
  }
}

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('default-review-language')
    localStorage.removeItem('theme')
    getMeMock.mockReturnValue({ isLoading: false, isError: false })
  })

  it('shows account and system preferences together', () => {
    renderPage()

    expect(screen.getByRole('heading', { name: 'Account & system settings' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'System preferences' })).toBeInTheDocument()
  })

  it('updates and persists the theme preference', () => {
    const { store } = renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'Dark' }))

    expect(store.getState().ui.theme).toBe('dark')
    expect(screen.getByRole('button', { name: 'Dark' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('persists the selected default review language', () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Default programming language'), {
      target: { value: 'PYTHON' },
    })

    expect(localStorage.getItem('default-review-language')).toBe('PYTHON')
  })
})

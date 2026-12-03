import { fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { store } from '../../../app/store/store'
import { clearCredentials, setCredentials } from '../../../features/auth/store/authSlice'
import { AppShell } from './AppShell'

function renderAppShell(role: 'DEVELOPER' | 'ADMINISTRATOR') {
  store.dispatch(
    setCredentials({
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      role,
    }),
  )

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <AppShell onLogout={() => {}}>Page content</AppShell>
      </MemoryRouter>
    </Provider>,
  )
}

describe('AppShell responsive navigation', () => {
  afterEach(() => {
    store.dispatch(clearCredentials())
  })

  it('uses the hamburger menu instead of the bottom bar for administrators', () => {
    renderAppShell('ADMINISTRATOR')

    expect(screen.queryByRole('navigation', { name: 'Mobile navigation' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open admin navigation' }))

    const adminMenu = screen.getByRole('navigation', { name: 'Admin navigation' })
    expect(within(adminMenu).getByRole('link', { name: 'Users' })).toHaveAttribute('href', '/users')
    expect(within(adminMenu).getByRole('link', { name: 'Audit Log' })).toHaveAttribute(
      'href',
      '/audit-log',
    )
  })

  it('keeps the bottom navigation for developers', () => {
    renderAppShell('DEVELOPER')

    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open admin navigation' })).not.toBeInTheDocument()
  })
})

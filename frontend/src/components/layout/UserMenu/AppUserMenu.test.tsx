import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { store } from '../../../app/store/store'
import { clearCredentials, setCredentials } from '../../../features/auth/store/authSlice'
import { AppUserMenu } from './AppUserMenu'

function CurrentPath() {
  const { pathname } = useLocation()
  return <span data-testid="current-path">{pathname}</span>
}

describe('AppUserMenu', () => {
  afterEach(() => {
    store.dispatch(clearCredentials())
  })

  it('navigates from the menu links and closes the menu', () => {
    store.dispatch(
      setCredentials({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'DEVELOPER',
      }),
    )

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <AppUserMenu onLogout={() => {}} />
          <CurrentPath />
        </MemoryRouter>
      </Provider>,
    )

    fireEvent.click(screen.getByRole('button', { name: /test user/i }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'My Profile' }))

    expect(screen.getByTestId('current-path')).toHaveTextContent('/account')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /test user/i }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Settings' }))

    expect(screen.getByTestId('current-path')).toHaveTextContent('/settings')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

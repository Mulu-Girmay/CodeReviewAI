import { useLogoutMutation } from '../../features/auth/api/authApi'
import { tokenStorage } from '../../features/auth/utils/tokenStorage'
import { AppShell } from './AppShell/AppShell'
import { Outlet } from 'react-router-dom'

export function ProtectedLayout() {
  const [logout] = useLogoutMutation()

  const handleLogout = async () => {
    const refreshToken = tokenStorage.getRefreshToken() ?? ''
    try {
      await logout({ refreshToken }).unwrap()
    } catch {
      // onQueryStarted always clears tokens and Redux state in finally,
      // so the user is logged out regardless of server response.
    }
  }

  return (
    <AppShell onLogout={handleLogout}>
      <Outlet />
    </AppShell>
  )
}

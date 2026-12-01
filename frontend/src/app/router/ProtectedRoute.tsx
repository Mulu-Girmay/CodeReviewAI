import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

export function ProtectedRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const mustChangePassword = useAppSelector((state) => state.auth.user?.mustChangePassword === true)

  const location = useLocation()
  const isPasswordChangePage = location.pathname === '/change-password'

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (mustChangePassword && !isPasswordChangePage) {
    return <Navigate to="/change-password" replace />
  }

  if (!mustChangePassword && isPasswordChangePage) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}

import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import type { UserRole } from '../../features/auth/types/auth.types'

interface RoleGuardProps {
  allowedRoles: UserRole[]
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const user = useAppSelector((state) => state.auth.user)

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}

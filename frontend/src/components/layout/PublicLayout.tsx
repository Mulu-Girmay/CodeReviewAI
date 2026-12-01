import { Outlet } from 'react-router-dom'
import { AuthLayout } from './AuthLayout/AUthLayout'

export function PublicLayout() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  )
}

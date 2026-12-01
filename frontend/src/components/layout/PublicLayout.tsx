import { Outlet } from 'react-router-dom'
import { AuthLayout } from './AuthLayout/AuthLayout'

export function PublicLayout() {
  return (
    <AuthLayout>
      <Outlet />
    </AuthLayout>
  )
}

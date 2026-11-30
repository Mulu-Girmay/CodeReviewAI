import type { ReactNode } from 'react'
import { useAppSelector } from '../../app/store/hooks'
import { useAuthInitialization } from '../../features/auth/hooks/useAuthInitialization'

interface AuthProviderProps {
  children: ReactNode
}

const AuthProvider = ({ children }: AuthProviderProps) => {
  useAuthInitialization()

  const isInitialized = useAppSelector((state) => state.auth.isInitialized)

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-current border-t-transparent" />
      </div>
    )
  }

  return <>{children}</>
}

export default AuthProvider

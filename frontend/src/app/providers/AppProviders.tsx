import type { ReactNode } from 'react'
import { Provider } from 'react-redux'

import { store } from '../store/store'
import AuthProvider from './AuthProvider'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Provider store={store}>
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  )
}

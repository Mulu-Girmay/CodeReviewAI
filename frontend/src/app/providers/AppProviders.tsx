import type { ReactNode } from 'react'
import { Provider } from 'react-redux'

import { store } from '../store/store'
import AuthProvider from './AuthProvider'
import { ThemeProvider } from './ThemeProvider'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Provider store={store}>
      <ThemeProvider />
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  )
}

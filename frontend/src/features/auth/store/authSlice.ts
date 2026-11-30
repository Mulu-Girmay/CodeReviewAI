import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser } from '../types/auth.types'

interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isInitialized: boolean
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitialized: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload
      state.isAuthenticated = true
    },

    clearCredentials: (state) => {
      state.user = null
      state.isAuthenticated = false
    },

    setInitialized: (state) => {
      state.isInitialized = true
    },
  },
})

export const { setCredentials, clearCredentials, setInitialized } = authSlice.actions

export default authSlice.reducer

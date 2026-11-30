import { configureStore } from '@reduxjs/toolkit'
import uiReducer from './uiSlice'
import { baseApi } from './baseApi'
import authReducer from '../../features/auth/store/authSlice'
export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },

  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

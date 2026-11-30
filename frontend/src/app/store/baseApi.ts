import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { tokenStorage } from '../../features/auth/utils/tokenStorage'

export const baseApi = createApi({
  reducerPath: 'api',

  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_BASE_URL,

    prepareHeaders: (headers) => {
      const token = tokenStorage.getAccessToken()

      if (token) {
        headers.set('Authorization', `Bearer ${token}`)
      }

      return headers
    },
  }),

  tagTypes: ['User', 'Review'],

  endpoints: () => ({}),
})

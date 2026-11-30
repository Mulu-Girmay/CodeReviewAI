import { baseApi } from '../../../app/store/baseApi'
import type {
  ApiResponse,
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshRequest,
  RefreshResponse,
} from '../types/auth.types'
import { tokenStorage } from '../utils/tokenStorage'
import { clearCredentials, setCredentials } from '../store/authSlice'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponse>, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          const { data } = await queryFulfilled
          tokenStorage.setAccessToken(data.data.tokens.accessToken)
          tokenStorage.setRefreshToken(data.data.tokens.refreshToken)
          dispatch(setCredentials(data.data.user))
        } catch {
          // RTK Query exposes the request error to the component.
        }
      },
    }),

    register: builder.mutation<ApiResponse<RegisterResponse>, RegisterRequest>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),

    refreshTokens: builder.mutation<ApiResponse<RefreshResponse>, RefreshRequest>({
      query: (credentials) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          tokenStorage.setAccessToken(data.data.accessToken)
          tokenStorage.setRefreshToken(data.data.refreshToken)
        } catch {
          // The calling component or initialization logic handles the error.
        }
      },
    }),

    logout: builder.mutation<ApiResponse<null>, RefreshRequest>({
      query: (credentials) => ({
        url: '/auth/logout',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled
        } finally {
          // Always clear local state regardless of server response.
          tokenStorage.clearTokens()
          dispatch(clearCredentials())
          dispatch(baseApi.util.resetApiState())
        }
      },
    }),

    getMe: builder.query<ApiResponse<AuthUser>, void>({
      query: () => '/users/me',
      providesTags: ['User'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useRefreshTokensMutation,
  useLogoutMutation,
  useGetMeQuery,
} = authApi

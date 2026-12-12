import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { clearCredentials } from '../../features/auth/store/authSlice'
import { tokenStorage } from '../../features/auth/utils/tokenStorage'

const AUTH_ENDPOINTS_WITHOUT_REAUTH = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
])

type RefreshApiResponse = {
  data?: {
    accessToken?: string
    refreshToken?: string
  }
}

type TokenSyncMessage = {
  type: 'TOKENS_REFRESHED' | 'TOKENS_CLEARED'
  accessToken?: string
  refreshToken?: string
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',

  prepareHeaders: (headers) => {
    const token = tokenStorage.getAccessToken()

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    return headers
  },
})

let refreshInFlight: Promise<boolean> | null = null

const tokenSyncChannel =
  typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('auth-token-sync') : null

tokenSyncChannel?.addEventListener('message', (event: MessageEvent<TokenSyncMessage>) => {
  if (
    event.data?.type === 'TOKENS_REFRESHED' &&
    event.data.accessToken &&
    event.data.refreshToken
  ) {
    tokenStorage.setAccessToken(event.data.accessToken)
    tokenStorage.setRefreshToken(event.data.refreshToken)
  } else if (event.data?.type === 'TOKENS_CLEARED') {
    tokenStorage.clearTokens()
  }
})

function getRequestUrl(args: string | FetchArgs): string {
  return typeof args === 'string' ? args : args.url
}

async function withCrossTabRefreshLock<T>(operation: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('auth-token-refresh', operation)
  }

  return operation()
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status !== 401) {
    return result
  }

  const requestUrl = getRequestUrl(args)
  if (AUTH_ENDPOINTS_WITHOUT_REAUTH.has(requestUrl)) {
    return result
  }

  const initialRefreshToken = tokenStorage.getRefreshToken()
  if (!initialRefreshToken) {
    return result
  }

  if (!refreshInFlight) {
    refreshInFlight = withCrossTabRefreshLock(async () => {
      const currentRefreshToken = tokenStorage.getRefreshToken()

      // Another tab already rotated the refresh token and synced a fresh access token.
      if (
        currentRefreshToken &&
        currentRefreshToken !== initialRefreshToken &&
        tokenStorage.getAccessToken()
      ) {
        return true
      }

      if (!currentRefreshToken) {
        tokenStorage.clearTokens()
        api.dispatch(clearCredentials())
        api.dispatch(baseApi.util.resetApiState())
        return false
      }

      const refreshResult = await rawBaseQuery(
        {
          url: '/auth/refresh',
          method: 'POST',
          body: { refreshToken: currentRefreshToken },
        },
        api,
        extraOptions,
      )

      const tokens = (refreshResult.data as RefreshApiResponse | undefined)?.data
      if (tokens?.accessToken && tokens?.refreshToken) {
        tokenStorage.setAccessToken(tokens.accessToken)
        tokenStorage.setRefreshToken(tokens.refreshToken)
        tokenSyncChannel?.postMessage({
          type: 'TOKENS_REFRESHED',
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        } satisfies TokenSyncMessage)
        return true
      }

      tokenStorage.clearTokens()
      tokenSyncChannel?.postMessage({ type: 'TOKENS_CLEARED' } satisfies TokenSyncMessage)
      api.dispatch(clearCredentials())
      api.dispatch(baseApi.util.resetApiState())
      return false
    }).finally(() => {
      refreshInFlight = null
    })
  }

  const refreshed = await refreshInFlight
  if (!refreshed) {
    return result
  }

  return rawBaseQuery(args, api, extraOptions)
}

export const baseApi = createApi({
  reducerPath: 'api',

  baseQuery: baseQueryWithReauth,

  tagTypes: ['User', 'Review'],

  endpoints: () => ({}),
})

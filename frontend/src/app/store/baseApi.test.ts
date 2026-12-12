import { configureStore } from '@reduxjs/toolkit'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer, { setCredentials } from '../../features/auth/store/authSlice'
import { tokenStorage } from '../../features/auth/utils/tokenStorage'
import { baseApi } from './baseApi'

const testApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProtectedResource: builder.query<{ ok: boolean; id: string }, string>({
      query: (id) => `/reviews/${id}`,
    }),
    loginAttempt: builder.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/auth/login', method: 'POST', body: {} }),
    }),
  }),
})

function createTestStore() {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  })

  store.dispatch(
    setCredentials({
      id: 'user-1',
      name: 'Test User',
      email: 'test@example.com',
      role: 'DEVELOPER',
    }),
  )

  return store
}

describe('baseApi re-authentication', () => {
  beforeEach(() => {
    tokenStorage.clearTokens()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    tokenStorage.clearTokens()
  })

  it('refreshes tokens once and retries concurrent 401 requests', async () => {
    tokenStorage.setAccessToken('expired-access')
    tokenStorage.setRefreshToken('valid-refresh')

    let resourceCalls = 0
    let refreshCalls = 0

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : ''

      if (url.endsWith('/auth/refresh')) {
        refreshCalls += 1
        return new Response(
          JSON.stringify({
            message: 'Tokens refreshed successfully',
            data: {
              accessToken: 'fresh-access',
              refreshToken: 'fresh-refresh',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      resourceCalls += 1
      const authHeader = input instanceof Request ? input.headers.get('Authorization') : null
      if (authHeader === 'Bearer fresh-access') {
        const id = url.split('/').pop() ?? ''
        return new Response(JSON.stringify({ ok: true, id }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const store = createTestStore()
    const [first, second] = await Promise.all([
      store.dispatch(testApi.endpoints.getProtectedResource.initiate('1', { forceRefetch: true })),
      store.dispatch(testApi.endpoints.getProtectedResource.initiate('2', { forceRefetch: true })),
    ])

    expect(refreshCalls).toBe(1)
    expect(resourceCalls).toBe(4)
    expect(first.data).toEqual({ ok: true, id: '1' })
    expect(second.data).toEqual({ ok: true, id: '2' })
    expect(tokenStorage.getAccessToken()).toBe('fresh-access')
    expect(tokenStorage.getRefreshToken()).toBe('fresh-refresh')
  })

  it('clears credentials when token refresh fails', async () => {
    tokenStorage.setAccessToken('expired-access')
    tokenStorage.setRefreshToken('revoked-refresh')

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const store = createTestStore()
    const result = await store.dispatch(
      testApi.endpoints.getProtectedResource.initiate('1', { forceRefetch: true }),
    )

    expect('error' in result).toBe(true)
    expect(tokenStorage.getAccessToken()).toBeNull()
    expect(tokenStorage.getRefreshToken()).toBeNull()
    expect(store.getState().auth.isAuthenticated).toBe(false)
  })

  it('does not attempt token refresh on 401 from /auth/login', async () => {
    tokenStorage.setRefreshToken('valid-refresh')
    let refreshCalls = 0

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof Request ? input.url : ''
      if (url.endsWith('/auth/refresh')) {
        refreshCalls += 1
      }
      return new Response(JSON.stringify({ message: 'Invalid email or password' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const store = createTestStore()
    await store.dispatch(testApi.endpoints.loginAttempt.initiate())

    expect(refreshCalls).toBe(0)
    expect(store.getState().auth.isAuthenticated).toBe(true)
  })
})

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { act } from 'react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { StrictMode, type ReactNode } from 'react'
import { baseApi } from '../../../app/store/baseApi'
import authReducer, { clearCredentials, setCredentials } from '../store/authSlice'
import { tokenStorage } from '../utils/tokenStorage'
import { authApi } from '../api/authApi'
import { useAuthInitialization, _resetInitialized } from './useAuthInitialization'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  })

type TestStore = ReturnType<typeof makeStore>

const makeWrapper =
  (store: TestStore) =>
  ({ children }: { children: ReactNode }) => <Provider store={store}>{children}</Provider>

const makeStrictWrapper =
  (store: TestStore) =>
  ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <Provider store={store}>{children}</Provider>
    </StrictMode>
  )

const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'DEVELOPER' as const,
  status: 'ACTIVE' as const,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  lastLoginAt: null,
}

const mockRefreshResponse = {
  message: 'Tokens refreshed successfully',
  data: { accessToken: 'new-access-token', refreshToken: 'new-refresh-token' },
}

const mockProfileResponse = {
  message: 'Profile retrieved successfully',
  data: mockUser,
}

// Builds a minimal mock thunk that resolves with the given payload.
// The hook uses `'error' in result` to detect failure, so success must
// return an object without an `error` key.
const makeSuccessThunk = (data: unknown) => {
  const thunk = () => Promise.resolve({ data })
  thunk.arg = {}
  thunk.requestId = 'req'
  thunk.abort = vi.fn()
  thunk.unwrap = () => Promise.resolve({ data })
  thunk.reset = vi.fn()
  thunk.unsubscribe = vi.fn()
  return thunk
}

const makeErrorThunk = () => {
  const thunk = () => Promise.resolve({ error: { status: 401, data: 'Unauthorized' } })
  thunk.arg = {}
  thunk.requestId = 'req'
  thunk.abort = vi.fn()
  thunk.unwrap = () => Promise.reject(new Error('Unauthorized'))
  thunk.reset = vi.fn()
  thunk.unsubscribe = vi.fn()
  return thunk
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useAuthInitialization', () => {
  beforeEach(() => {
    // Reset the module-level guard so each test starts fresh.
    _resetInitialized()
    tokenStorage.clearTokens()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    tokenStorage.clearTokens()
  })

  // -------------------------------------------------------------------------
  describe('No existing session', () => {
    it('marks initialization complete without calling refresh when no refresh token exists', async () => {
      const refreshSpy = vi.spyOn(authApi.endpoints.refreshTokens, 'initiate')
      const store = makeStore()

      const { result } = renderHook(() => useAuthInitialization(), {
        wrapper: makeWrapper(store),
      })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      expect(refreshSpy).not.toHaveBeenCalled()
      expect(store.getState().auth.isAuthenticated).toBe(false)
      expect(store.getState().auth.user).toBeNull()
      expect(result.current).toBeUndefined()
    })
  })

  // -------------------------------------------------------------------------
  describe('Successful restoration', () => {
    it('refreshes tokens, fetches profile, and hydrates Redux state', async () => {
      tokenStorage.setRefreshToken('stored-refresh-token')

      const refreshSpy = vi
        .spyOn(authApi.endpoints.refreshTokens, 'initiate')
        .mockReturnValue(
          makeSuccessThunk(mockRefreshResponse) as unknown as ReturnType<
            typeof authApi.endpoints.refreshTokens.initiate
          >,
        )

      const getMeSpy = vi
        .spyOn(authApi.endpoints.getMe, 'initiate')
        .mockReturnValue(
          makeSuccessThunk(mockProfileResponse) as unknown as ReturnType<
            typeof authApi.endpoints.getMe.initiate
          >,
        )

      const store = makeStore()
      renderHook(() => useAuthInitialization(), { wrapper: makeWrapper(store) })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      expect(refreshSpy).toHaveBeenCalledWith({ refreshToken: 'stored-refresh-token' })
      expect(getMeSpy).toHaveBeenCalledWith(undefined, { forceRefetch: true })
      expect(store.getState().auth.isAuthenticated).toBe(true)
      expect(store.getState().auth.user).toEqual(mockUser)
    })
  })

  // -------------------------------------------------------------------------
  // B. Refresh-token rotation
  // Tests that onQueryStarted in refreshTokens stores BOTH new tokens.
  // We use a real fetch mock (MSW-style via vi.stubGlobal) is overkill here;
  // instead we dispatch the real mutation against a mocked fetch response
  // so onQueryStarted actually executes.
  describe('Refresh-token rotation', () => {
    it('stores both new access token and new refresh token after successful refresh', async () => {
      const store = makeStore()

      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify(mockRefreshResponse), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      )

      await act(async () => {
        await store.dispatch(
          authApi.endpoints.refreshTokens.initiate({ refreshToken: 'old-token' }),
        )
      })

      expect(tokenStorage.getAccessToken()).toBe('new-access-token')
      expect(tokenStorage.getRefreshToken()).toBe('new-refresh-token')

      vi.unstubAllGlobals()
    })

    it('does not retain the old refresh token after rotation', async () => {
      tokenStorage.setRefreshToken('old-refresh-token')
      const store = makeStore()

      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify(mockRefreshResponse), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        ),
      )

      await act(async () => {
        await store.dispatch(
          authApi.endpoints.refreshTokens.initiate({ refreshToken: 'old-refresh-token' }),
        )
      })

      expect(tokenStorage.getRefreshToken()).toBe('new-refresh-token')
      expect(tokenStorage.getRefreshToken()).not.toBe('old-refresh-token')

      vi.unstubAllGlobals()
    })
  })

  // -------------------------------------------------------------------------
  describe('Cross-tab refresh lock', () => {
    afterEach(() => {
      Reflect.deleteProperty(navigator, 'locks')
    })

    it('refreshes under the shared lock using the token another tab stored while waiting', async () => {
      tokenStorage.setRefreshToken('old-refresh-token')

      const request = vi.fn(async (_name: string, callback: () => Promise<unknown>) => {
        // Simulates another tab rotating the token while this tab waits for the lock.
        tokenStorage.setRefreshToken('rotated-by-other-tab')
        return callback()
      })
      Object.defineProperty(navigator, 'locks', { value: { request }, configurable: true })

      const refreshSpy = vi
        .spyOn(authApi.endpoints.refreshTokens, 'initiate')
        .mockReturnValue(
          makeSuccessThunk(mockRefreshResponse) as unknown as ReturnType<
            typeof authApi.endpoints.refreshTokens.initiate
          >,
        )
      vi.spyOn(authApi.endpoints.getMe, 'initiate').mockReturnValue(
        makeSuccessThunk(mockProfileResponse) as unknown as ReturnType<
          typeof authApi.endpoints.getMe.initiate
        >,
      )

      const store = makeStore()
      renderHook(() => useAuthInitialization(), { wrapper: makeWrapper(store) })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      expect(request).toHaveBeenCalledWith('auth-token-refresh', expect.any(Function))
      expect(refreshSpy).toHaveBeenCalledWith({ refreshToken: 'rotated-by-other-tab' })
      expect(store.getState().auth.isAuthenticated).toBe(true)
    })
  })

  // -------------------------------------------------------------------------
  describe('Failed restoration — refresh fails', () => {
    it('clears tokens and Redux state, stays unauthenticated, completes initialization', async () => {
      tokenStorage.setRefreshToken('expired-refresh-token')

      vi.spyOn(authApi.endpoints.refreshTokens, 'initiate').mockReturnValue(
        makeErrorThunk() as unknown as ReturnType<typeof authApi.endpoints.refreshTokens.initiate>,
      )

      const clearSpy = vi.spyOn(tokenStorage, 'clearTokens')
      const store = makeStore()

      renderHook(() => useAuthInitialization(), { wrapper: makeWrapper(store) })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      expect(clearSpy).toHaveBeenCalled()
      expect(store.getState().auth.isAuthenticated).toBe(false)
      expect(store.getState().auth.user).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // A. Failed restoration — getMe fails after refresh succeeds
  describe('Failed restoration — profile fetch fails', () => {
    it('clears both tokens and Redux state even when refresh succeeded', async () => {
      tokenStorage.setRefreshToken('valid-refresh-token')

      vi.spyOn(authApi.endpoints.refreshTokens, 'initiate').mockReturnValue(
        makeSuccessThunk(mockRefreshResponse) as unknown as ReturnType<
          typeof authApi.endpoints.refreshTokens.initiate
        >,
      )

      vi.spyOn(authApi.endpoints.getMe, 'initiate').mockReturnValue(
        makeErrorThunk() as unknown as ReturnType<typeof authApi.endpoints.getMe.initiate>,
      )

      const clearSpy = vi.spyOn(tokenStorage, 'clearTokens')
      const store = makeStore()

      renderHook(() => useAuthInitialization(), { wrapper: makeWrapper(store) })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      // Both tokens must be cleared — not just the refresh token.
      expect(clearSpy).toHaveBeenCalled()
      expect(tokenStorage.getAccessToken()).toBeNull()
      expect(tokenStorage.getRefreshToken()).toBeNull()
      expect(store.getState().auth.isAuthenticated).toBe(false)
      expect(store.getState().auth.user).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // C. React StrictMode — module-level flag prevents double refresh
  describe('StrictMode double-mount', () => {
    it('fires the refresh endpoint exactly once under StrictMode remount', async () => {
      tokenStorage.setRefreshToken('refresh-token')

      const refreshSpy = vi
        .spyOn(authApi.endpoints.refreshTokens, 'initiate')
        .mockReturnValue(
          makeSuccessThunk(mockRefreshResponse) as unknown as ReturnType<
            typeof authApi.endpoints.refreshTokens.initiate
          >,
        )

      vi.spyOn(authApi.endpoints.getMe, 'initiate').mockReturnValue(
        makeSuccessThunk(mockProfileResponse) as unknown as ReturnType<
          typeof authApi.endpoints.getMe.initiate
        >,
      )

      const store = makeStore()

      renderHook(() => useAuthInitialization(), {
        wrapper: makeStrictWrapper(store),
      })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      // StrictMode mounts → unmounts → remounts. The module-level flag
      // must prevent the second mount from firing a second refresh.
      expect(refreshSpy).toHaveBeenCalledTimes(1)
    })
  })

  // -------------------------------------------------------------------------
  describe('Initialization guard — re-renders', () => {
    it('does not make duplicate requests on re-render', async () => {
      tokenStorage.setRefreshToken('refresh-token')

      const refreshSpy = vi
        .spyOn(authApi.endpoints.refreshTokens, 'initiate')
        .mockReturnValue(
          makeSuccessThunk(mockRefreshResponse) as unknown as ReturnType<
            typeof authApi.endpoints.refreshTokens.initiate
          >,
        )

      vi.spyOn(authApi.endpoints.getMe, 'initiate').mockReturnValue(
        makeSuccessThunk(mockProfileResponse) as unknown as ReturnType<
          typeof authApi.endpoints.getMe.initiate
        >,
      )

      const store = makeStore()
      const { rerender } = renderHook(() => useAuthInitialization(), {
        wrapper: makeWrapper(store),
      })

      await waitFor(() => expect(store.getState().auth.isInitialized).toBe(true))

      act(() => {
        rerender()
      })
      act(() => {
        rerender()
      })

      expect(refreshSpy).toHaveBeenCalledTimes(1)
    })
  })

  // -------------------------------------------------------------------------
  describe('Existing login and logout reducers', () => {
    it('setCredentials sets user and isAuthenticated', () => {
      const store = makeStore()
      store.dispatch(setCredentials(mockUser))

      expect(store.getState().auth.user).toEqual(mockUser)
      expect(store.getState().auth.isAuthenticated).toBe(true)
    })

    it('clearCredentials clears user and isAuthenticated', () => {
      const store = makeStore()
      store.dispatch(setCredentials(mockUser))
      store.dispatch(clearCredentials())

      expect(store.getState().auth.user).toBeNull()
      expect(store.getState().auth.isAuthenticated).toBe(false)
    })
  })
})

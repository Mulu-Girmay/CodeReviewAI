import { useEffect } from 'react'
import { useAppDispatch } from '../../../app/store/hooks'
import { baseApi } from '../../../app/store/baseApi'
import { clearCredentials, setCredentials, setInitialized } from '../store/authSlice'
import { authApi } from '../api/authApi'
import { tokenStorage } from '../utils/tokenStorage'

// Module-level flag — survives StrictMode's unmount/remount cycle.
// A useRef would reset on remount; this does not.
let initialized = false

// Exported only for test isolation — do not call in production code.
export const _resetInitialized = () => {
  initialized = false
}

export const useAuthInitialization = () => {
  const dispatch = useAppDispatch()

  useEffect(() => {
    if (initialized) return
    initialized = true

    const restoreSession = async () => {
      const refreshToken = tokenStorage.getRefreshToken()

      if (!refreshToken) {
        dispatch(setInitialized())
        return
      }

      try {
        // Step 1: Exchange the stored refresh token for a new token pair.
        // Take the same cross-tab lock as baseApi, so two tabs that open at the same
        // moment do not both spend the same one-time refresh token.
        const refresh = async () => {
          // Another tab may have rotated the token while this tab waited for the lock.
          const latest = tokenStorage.getRefreshToken() ?? refreshToken
          return dispatch(authApi.endpoints.refreshTokens.initiate({ refreshToken: latest }))
        }
        const refreshResult = await (typeof navigator !== 'undefined' && navigator.locks?.request
          ? navigator.locks.request('auth-token-refresh', refresh)
          : refresh())

        if ('error' in refreshResult) {
          throw new Error('Refresh failed')
        }

        // refreshTokens.onQueryStarted already stored both new tokens
        // via tokenStorage — no manual storage needed here.

        // Step 2: Fetch the current user profile with the new access token.
        const profileResult = await dispatch(
          authApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }),
        )

        if ('error' in profileResult || !profileResult.data) {
          throw new Error('Profile fetch failed')
        }

        // Step 3: Hydrate Redux auth state.
        dispatch(setCredentials(profileResult.data.data))
      } catch {
        // Any failure — expired token, revoked token, disabled account,
        // network error — results in a clean logged-out state.
        tokenStorage.clearTokens()
        dispatch(clearCredentials())
        dispatch(baseApi.util.resetApiState())
      } finally {
        dispatch(setInitialized())
      }
    }

    void restoreSession()
  }, [dispatch])
}

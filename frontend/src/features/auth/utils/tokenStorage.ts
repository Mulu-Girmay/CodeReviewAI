let accessToken: string | null = null

export const tokenStorage = {
  getAccessToken: () => accessToken,

  setAccessToken: (token: string) => {
    accessToken = token
  },

  getRefreshToken: () => {
    return localStorage.getItem('refreshToken')
  },

  setRefreshToken: (token: string) => {
    localStorage.setItem('refreshToken', token)
  },

  clearTokens: () => {
    accessToken = null
    localStorage.removeItem('refreshToken')
  },
}

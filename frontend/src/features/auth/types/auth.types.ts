export type UserRole = 'DEVELOPER' | 'ADMINISTRATOR'

export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'DISABLED'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  mustChangePassword?: boolean
  status?: UserStatus
  createdAt?: string
  lastLoginAt?: string | null
  updatedAt?: string
}

export interface ApiResponse<T> {
  message: string
  data: T
}

export interface MessageResponse {
  message: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface ResetPasswordRequest {
  token: string
  password: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface LoginResponse {
  user: AuthUser
  tokens: {
    accessToken: string
    refreshToken: string
  }
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface RegisterResponse {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  createdAt: string
  message: string
}

export interface RefreshRequest {
  refreshToken: string
}

export interface RefreshResponse {
  accessToken: string
  refreshToken: string
}

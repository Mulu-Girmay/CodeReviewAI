import { baseApi } from '../../../app/store/baseApi'

export type AdminUserRole = 'DEVELOPER' | 'ADMINISTRATOR'
export type AdminUserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'DISABLED'

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminUserRole
  status: AdminUserStatus
  emailVerifiedAt: string | null
  createdAt: string
  updatedAt: string
  lastLoginAt: string | null
  _count: { reviews: number }
}

export interface AdminUserStats {
  totalUsers: number
  activeUsers: number
  pendingUsers: number
  disabledUsers: number
  totalReviews: number
}

export interface AdminUsersResponse {
  message: string
  data: {
    users: AdminUser[]
    total: number
    page: number
    limit: number
    stats: AdminUserStats
  }
}

export interface CreateAdminUserRequest {
  name: string
  email: string
  temporaryPassword: string
  role: AdminUserRole
}

export interface CreateAdminUserResponse {
  message: string
  data: {
    id: string
    name: string
    email: string
    role: AdminUserRole
    status: AdminUserStatus
    createdAt: string
    message: string
  }
}

export interface AuditLogRecord {
  id: string
  actorUserId: string | null
  action: string
  resourceType: string
  resourceId: string | null
  metadata: unknown
  ipAddress: string | null
  createdAt: string
  actor: {
    id: string
    name: string
    email: string
    role: AdminUserRole
  } | null
}

export interface AuditLogsResponse {
  message: string
  data: {
    logs: AuditLogRecord[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

export interface AuditLogQuery {
  page: number
  limit: number
  search?: string
  action?: string
  resourceType?: string
  from?: string
  to?: string
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query<
      AdminUsersResponse,
      {
        page: number
        limit: number
        search?: string
        role?: AdminUserRole
        status?: AdminUserStatus
      }
    >({
      query: (params) => ({
        url: '/users',
        params,
      }),
      providesTags: ['User'],
    }),
    createAdminUser: builder.mutation<CreateAdminUserResponse, CreateAdminUserRequest>({
      query: (body) => ({
        url: '/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['User'],
    }),
    updateAdminUserStatus: builder.mutation<
      { message: string; data: Pick<AdminUser, 'id' | 'status'> },
      { userId: string; status: Exclude<AdminUserStatus, 'PENDING_VERIFICATION'> }
    >({
      query: ({ userId, status }) => ({
        url: `/users/${userId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['User'],
    }),
    getAuditLogs: builder.query<AuditLogsResponse, AuditLogQuery>({
      query: (params) => ({
        url: '/audit-logs',
        params,
      }),
    }),
  }),
})

export const {
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateAdminUserStatusMutation,
  useGetAuditLogsQuery,
} = adminApi

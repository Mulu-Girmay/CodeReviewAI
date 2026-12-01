import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CheckCircle2,
  CircleOff,
  Clock3,
  MailPlus,
  Search,
  Shield,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAppSelector } from '../../../../app/store/hooks'
import { PageHeader } from '../../../../components/layout/PageHeader/AppPageHeader'
import { AppAlert } from '../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../components/ui/Card/AppCard'
import { AppConfirmDialog } from '../../../../components/ui/confirmDialog/AppConfirmDialog'
import { AppInput } from '../../../../components/ui/Input/AppInput'
import { AppModal } from '../../../../components/ui/Modal/AppModal'
import { AppRelativeTime } from '../../../../components/ui/RelativeTime/AppRelativeTime'
import { AppSelect } from '../../../../components/ui/Selector/AppSelector'
import { AppStatCard } from '../../../../components/ui/StatCard/AppStatCard'
import { AppTable } from '../../../../components/ui/Table/AppTable'
import type { AppTableColumn } from '../../../../components/ui/Table/types'
import {
  useCreateAdminUserMutation,
  useGetAdminUsersQuery,
  useUpdateAdminUserStatusMutation,
  type AdminUser,
  type AdminUserRole,
  type AdminUserStatus,
  type CreateAdminUserRequest,
} from '../../api/adminApi'

const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(100),
  email: z.string().trim().email('Please provide a valid email address.').max(254),
  temporaryPassword: z
    .string()
    .min(8, 'Password must contain at least 8 characters.')
    .max(128, 'Password cannot exceed 128 characters.'),
  role: z.enum(['DEVELOPER', 'ADMINISTRATOR']),
})

type CreateUserFormValues = z.infer<typeof createUserSchema>

const EMPTY_USERS: AdminUser[] = []
const EMPTY_STATS = {
  totalUsers: 0,
  activeUsers: 0,
  pendingUsers: 0,
  disabledUsers: 0,
  totalReviews: 0,
}

const roleOptions = [
  { value: 'all', label: 'All roles' },
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'ADMINISTRATOR', label: 'Administrator' },
]

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING_VERIFICATION', label: 'Pending verification' },
  { value: 'DISABLED', label: 'Disabled' },
]

function getErrorMessage(error: unknown, fallback: string): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof error.data === 'object' &&
    error.data !== null &&
    'message' in error.data &&
    typeof error.data.message === 'string' &&
    error.data.message.trim()
  ) {
    return error.data.message
  }

  return fallback
}

function statusVariant(status: AdminUserStatus): 'success' | 'warning' | 'danger' {
  if (status === 'ACTIVE') return 'success'
  if (status === 'PENDING_VERIFICATION') return 'warning'
  return 'danger'
}

function roleLabel(role: AdminUserRole): string {
  return role === 'ADMINISTRATOR' ? 'Administrator' : 'Developer'
}

function isAdminUserRole(value: string): value is AdminUserRole {
  return value === 'DEVELOPER' || value === 'ADMINISTRATOR'
}

function isAdminUserStatus(value: string): value is AdminUserStatus {
  return value === 'ACTIVE' || value === 'PENDING_VERIFICATION' || value === 'DISABLED'
}

function CreateUserDialog({
  isOpen,
  onClose,
  onCreated,
}: {
  isOpen: boolean
  onClose: () => void
  onCreated: (email: string) => void
}) {
  const [createUser, { isLoading }] = useCreateAdminUserMutation()
  const [requestError, setRequestError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      temporaryPassword: '',
      role: 'DEVELOPER',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  const closeDialog = () => {
    setRequestError(null)
    reset()
    onClose()
  }

  const submit = async (values: CreateUserFormValues) => {
    setRequestError(null)

    try {
      const request: CreateAdminUserRequest = values
      await createUser(request).unwrap()
      onCreated(values.email)
      closeDialog()
    } catch (error: unknown) {
      setRequestError(getErrorMessage(error, 'Unable to create the user. Please try again.'))
    }
  }

  return (
    <AppModal
      isOpen={isOpen}
      onClose={closeDialog}
      title="Create user"
      subtitle="Add a developer or administrator to your workspace."
      description="A verification email will be sent. The new user will be asked to replace this temporary password after verification."
      size="md"
      closeOnOverlayClick={!isLoading}
      footer={
        <>
          <AppButton variant="secondary" onClick={closeDialog} disabled={isLoading}>
            Cancel
          </AppButton>
          <AppButton type="submit" form="create-user-form" loading={isLoading}>
            Create user
          </AppButton>
        </>
      }
    >
      <form
        id="create-user-form"
        className="space-y-4"
        onSubmit={handleSubmit(submit)}
        aria-busy={isLoading}
        noValidate
      >
        <AppInput
          {...register('name')}
          label="Full name"
          autoComplete="name"
          maxLength={100}
          required
          error={errors.name?.message}
        />
        <AppInput
          {...register('email')}
          label="Email address"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          error={errors.email?.message}
        />
        <AppInput
          {...register('temporaryPassword')}
          label="Temporary password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          showPasswordToggle
          error={errors.temporaryPassword?.message}
        />
        <AppSelect
          {...register('role')}
          label="Role"
          options={roleOptions.slice(1)}
          required
          error={errors.role?.message}
        />
        {requestError && <AppAlert variant="danger">{requestError}</AppAlert>}
      </form>
    </AppModal>
  )
}

export function UsersPage() {
  const currentUserId = useAppSelector((state) => state.auth.user?.id)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<'all' | AdminUserRole>('all')
  const [status, setStatus] = useState<'all' | AdminUserStatus>('all')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [userToUpdate, setUserToUpdate] = useState<AdminUser | null>(null)
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'danger'
    message: string
  } | null>(null)
  const [updateError, setUpdateError] = useState<string | null>(null)
  const { data, isLoading, isError, error, refetch } = useGetAdminUsersQuery({
    page,
    limit,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(role === 'all' ? {} : { role }),
    ...(status === 'all' ? {} : { status }),
  })
  const [updateStatus, { isLoading: isUpdatingStatus }] = useUpdateAdminUserStatusMutation()
  const users = data?.data.users ?? EMPTY_USERS
  const stats = data?.data.stats ?? EMPTY_STATS
  const total = data?.data.total ?? 0

  const updateUser = async () => {
    if (!userToUpdate) return

    setUpdateError(null)
    const newStatus = userToUpdate.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'
    try {
      await updateStatus({ userId: userToUpdate.id, status: newStatus }).unwrap()
      setFeedback({
        variant: 'success',
        message: `${userToUpdate.name} is now ${newStatus.toLowerCase()}.`,
      })
      setUserToUpdate(null)
    } catch (error: unknown) {
      setUpdateError(getErrorMessage(error, 'Unable to update user status. Please try again.'))
    }
  }

  const columns: AppTableColumn<AdminUser>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (user) => (
        <div className="flex min-w-44 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold text-text-secondary">
            {user.name.trim().charAt(0).toUpperCase() || <UserRound size={15} aria-hidden="true" />}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary">{user.name}</p>
            <p className="truncate font-mono text-[10px] text-text-secondary">{user.id}</p>
          </div>
        </div>
      ),
      className: 'min-w-56',
    },
    {
      key: 'email',
      title: 'Email',
      render: (user) => <span className="break-all text-xs text-text-primary">{user.email}</span>,
      className: 'min-w-56',
    },
    {
      key: 'role',
      title: 'Role',
      render: (user) => <Badge size="sm">{roleLabel(user.role)}</Badge>,
    },
    {
      key: 'status',
      title: 'Status',
      render: (user) => (
        <Badge variant={statusVariant(user.status)} size="sm">
          {user.status === 'PENDING_VERIFICATION'
            ? 'Pending verification'
            : user.status.toLowerCase()}
        </Badge>
      ),
    },
    {
      key: 'emailVerifiedAt',
      title: 'Verified',
      render: (user) => (
        <Badge variant={user.emailVerifiedAt ? 'success' : 'warning'} size="sm" className="gap-1">
          {user.emailVerifiedAt ? (
            <CheckCircle2 size={12} aria-hidden="true" />
          ) : (
            <Clock3 size={12} aria-hidden="true" />
          )}
          {user.emailVerifiedAt ? 'Verified' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'reviews',
      title: 'Reviews',
      render: (user) => <span className="text-sm font-medium">{user._count.reviews}</span>,
    },
    {
      key: 'lastLoginAt',
      title: 'Last login',
      render: (user) =>
        user.lastLoginAt ? (
          <AppRelativeTime date={user.lastLoginAt} className="text-xs" />
        ) : (
          <span className="text-xs text-text-secondary">Never</span>
        ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (user) => {
        if (user.status === 'PENDING_VERIFICATION') {
          return <span className="text-xs text-text-secondary">Awaiting verification</span>
        }
        if (user.id === currentUserId) {
          return <span className="text-xs text-text-secondary">Your account</span>
        }

        return (
          <AppButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={
              user.status === 'ACTIVE' ? (
                <CircleOff size={14} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={14} aria-hidden="true" />
              )
            }
            onClick={() => {
              setUpdateError(null)
              setUserToUpdate(user)
            }}
          >
            {user.status === 'ACTIVE' ? 'Disable' : 'Activate'}
          </AppButton>
        )
      },
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <PageHeader
        title="Users & permissions"
        description="Manage workspace accounts, roles, and access status. Review source code remains scoped to its owner."
        action={
          <AppButton
            type="button"
            leftIcon={<MailPlus size={16} aria-hidden="true" />}
            onClick={() => setIsCreateOpen(true)}
          >
            Create user
          </AppButton>
        }
      />

      {feedback && (
        <AppAlert variant={feedback.variant} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AppAlert>
      )}
      {updateError && !userToUpdate && <AppAlert variant="danger">{updateError}</AppAlert>}
      {isError && (
        <AppAlert variant="danger" onClose={() => void refetch()}>
          {getErrorMessage(error, 'Unable to load users. Please try again.')}
        </AppAlert>
      )}

      <section aria-label="User overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <AppStatCard
          title="Total users"
          value={isLoading ? '—' : stats.totalUsers}
          icon={<UsersRound size={18} aria-hidden="true" />}
        />
        <AppStatCard
          title="Active"
          value={isLoading ? '—' : stats.activeUsers}
          icon={<CheckCircle2 size={18} aria-hidden="true" />}
        />
        <AppStatCard
          title="Pending verification"
          value={isLoading ? '—' : stats.pendingUsers}
          icon={<Clock3 size={18} aria-hidden="true" />}
        />
        <AppStatCard
          title="Disabled"
          value={isLoading ? '—' : stats.disabledUsers}
          icon={<CircleOff size={18} aria-hidden="true" />}
        />
        <AppStatCard
          title="Total reviews"
          value={isLoading ? '—' : stats.totalReviews}
          icon={<Shield size={18} aria-hidden="true" />}
          description="Across all users"
        />
      </section>

      <AppCard padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-border p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">Workspace users</h2>
            <Badge size="sm">{total} results</Badge>
          </div>
          <div className="flex flex-col gap-2 xl:flex-row">
            <AppInput
              aria-label="Search users"
              placeholder="Search by name, email, or user ID…"
              value={search}
              maxLength={254}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              startIcon={<Search size={15} aria-hidden="true" />}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by role"
              options={roleOptions}
              value={role}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'all' || isAdminUserRole(value)) {
                  setRole(value)
                  setPage(1)
                }
              }}
              className="h-9 min-w-40 text-xs"
            />
            <AppSelect
              aria-label="Filter by status"
              options={statusOptions}
              value={status}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'all' || isAdminUserStatus(value)) {
                  setStatus(value)
                  setPage(1)
                }
              }}
              className="h-9 min-w-48 text-xs"
            />
          </div>
        </div>

        <AppTable
          columns={columns}
          data={users}
          rowKey="id"
          loading={isLoading}
          loadingRowCount={limit}
          emptyMessage="No users found"
          emptyDescription="Try changing your search or filters, or create a user to get started."
          emptyIcon={<UsersRound size={26} aria-hidden="true" />}
          ariaLabel="Workspace users"
          dense
          pagination={{
            page: page - 1,
            rowsPerPage: limit,
            total,
            onPageChange: (nextPage) => setPage(nextPage + 1),
            onRowsPerPageChange: (nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            },
          }}
        />
      </AppCard>

      <CreateUserDialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(email) => {
          setPage(1)
          setFeedback({
            variant: 'success',
            message: `Invitation sent to ${email}.`,
          })
        }}
      />

      <AppConfirmDialog
        isOpen={Boolean(userToUpdate)}
        onClose={() => {
          if (!isUpdatingStatus) {
            setUserToUpdate(null)
            setUpdateError(null)
          }
        }}
        onConfirm={() => void updateUser()}
        title={userToUpdate?.status === 'ACTIVE' ? 'Disable user?' : 'Activate user?'}
        description={
          userToUpdate?.status === 'ACTIVE'
            ? `${userToUpdate.name} will no longer be able to sign in.`
            : `Allow ${userToUpdate?.name ?? 'this user'} to sign in again?`
        }
        confirmText={userToUpdate?.status === 'ACTIVE' ? 'Disable user' : 'Activate user'}
        variant={userToUpdate?.status === 'ACTIVE' ? 'danger' : 'primary'}
        isLoading={isUpdatingStatus}
      >
        {updateError && (
          <AppAlert variant="danger" className="mt-4">
            {updateError}
          </AppAlert>
        )}
      </AppConfirmDialog>
    </div>
  )
}

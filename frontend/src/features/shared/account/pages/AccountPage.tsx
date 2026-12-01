import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, KeyRound, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAppSelector } from '../../../../app/store/hooks'
import { AppAlert } from '../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../components/ui/Card/AppCard'
import { AppInput } from '../../../../components/ui/Input/AppInput'
import { useChangePasswordMutation, useGetMeQuery } from '../../../auth/api/authApi'
import {
  changePasswordFormSchema,
  type ChangePasswordFormValues,
} from '../../../auth/schemas/authFormSchemas'
import type { AuthUser } from '../../../auth/types/auth.types'

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters.')
    .max(100, 'Name cannot exceed 100 characters.'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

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

function formatDate(value: string | null | undefined): string {
  if (!value) return 'Not available'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(date)
}

function getStatusVariant(status: AuthUser['status']) {
  if (status === 'ACTIVE') return 'success'
  if (status === 'PENDING_VERIFICATION') return 'warning'
  if (status === 'DISABLED') return 'danger'
  return 'default'
}

export function AccountSection() {
  const sessionUser = useAppSelector((state) => state.auth.user)
  const { data, isLoading, isError, error, refetch } = useGetMeQuery()
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation()

  const [passwordFeedback, setPasswordFeedback] = useState<{
    variant: 'success' | 'danger'
    message: string
  } | null>(null)
  const user = data?.data ?? sessionUser

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: sessionUser?.name ?? '' },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmation: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  useEffect(() => {
    if (user?.name) profileForm.reset({ name: user.name })
  }, [profileForm, user?.name])

  const savePassword = async (values: ChangePasswordFormValues) => {
    setPasswordFeedback(null)
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }).unwrap()
      passwordForm.reset()
      setPasswordFeedback({ variant: 'success', message: 'Your password has been changed.' })
    } catch (requestError: unknown) {
      setPasswordFeedback({
        variant: 'danger',
        message: getErrorMessage(requestError, 'Unable to change your password. Please try again.'),
      })
    }
  }

  if (isLoading && !user) {
    return (
      <AppCard>
        <p className="text-sm text-text-secondary" role="status">
          Loading account details…
        </p>
      </AppCard>
    )
  }

  return (
    <section className="space-y-5" aria-labelledby="account-section-title">
      <div>
        <h2 id="account-section-title" className="text-xl font-semibold text-text-primary">
          Account
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your profile information and keep your account secure.
        </p>
      </div>
      {isError && (
        <AppAlert variant="danger" onClose={() => void refetch()}>
          {getErrorMessage(error, 'Unable to load your latest account details.')}
        </AppAlert>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.5fr)]">
        <AppCard className="h-fit">
          <div className="flex items-center gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
              {user?.name?.trim().charAt(0).toUpperCase() || <UserRound size={22} />}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-text-primary">
                {user?.name ?? 'Your account'}
              </h2>
              <p className="truncate text-sm text-text-secondary">{user?.email ?? '—'}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {user?.role && (
              <Badge>
                <span className="capitalize">{user.role.toLowerCase()}</span>
              </Badge>
            )}
            {user?.status && (
              <Badge variant={getStatusVariant(user.status)}>
                {user.status.replaceAll('_', ' ').toLowerCase()}
              </Badge>
            )}
          </div>

          <dl className="mt-6 space-y-4 border-t border-border pt-5">
            <div className="flex items-start gap-3">
              <Mail size={16} className="mt-0.5 text-text-secondary" aria-hidden="true" />
              <div>
                <dt className="text-xs text-text-secondary">Email address</dt>
                <dd className="mt-0.5 break-all text-sm font-medium text-text-primary">
                  {user?.email ?? 'Not available'}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CalendarDays size={16} className="mt-0.5 text-text-secondary" aria-hidden="true" />
              <div>
                <dt className="text-xs text-text-secondary">Member since</dt>
                <dd className="mt-0.5 text-sm font-medium text-text-primary">
                  {formatDate(user?.createdAt)}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck size={16} className="mt-0.5 text-text-secondary" aria-hidden="true" />
              <div>
                <dt className="text-xs text-text-secondary">Last sign in</dt>
                <dd className="mt-0.5 text-sm font-medium text-text-primary">
                  {formatDate(user?.lastLoginAt)}
                </dd>
              </div>
            </div>
          </dl>
        </AppCard>

        <div className="space-y-5">
          <AppCard>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-text-secondary">
                <KeyRound size={18} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-text-primary">Change password</h2>
                <p className="mt-1 text-sm text-text-secondary">
                  Use your current password to set a new one.
                </p>
              </div>
            </div>

            <form
              className="space-y-4"
              onSubmit={passwordForm.handleSubmit(savePassword)}
              aria-busy={isChangingPassword}
              noValidate
            >
              <AppInput
                {...passwordForm.register('currentPassword')}
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
                showPasswordToggle
                error={passwordForm.formState.errors.currentPassword?.message}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <AppInput
                  {...passwordForm.register('newPassword')}
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  showPasswordToggle
                  error={passwordForm.formState.errors.newPassword?.message}
                />
                <AppInput
                  {...passwordForm.register('confirmation')}
                  label="Confirm new password"
                  type="password"
                  autoComplete="new-password"
                  required
                  showPasswordToggle
                  error={passwordForm.formState.errors.confirmation?.message}
                />
              </div>
              {passwordFeedback && (
                <AppAlert variant={passwordFeedback.variant}>{passwordFeedback.message}</AppAlert>
              )}
              <div className="flex justify-end">
                <AppButton type="submit" loading={isChangingPassword}>
                  Update password
                </AppButton>
              </div>
            </form>
          </AppCard>
        </div>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAppDispatch } from '../../../app/store/hooks'
import { baseApi } from '../../../app/store/baseApi'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { clearCredentials } from '../store/authSlice'
import { useChangePasswordMutation } from '../api/authApi'
import { tokenStorage } from '../utils/tokenStorage'
import { changePasswordFormSchema, type ChangePasswordFormValues } from '../schemas/authFormSchemas'

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof error.data === 'object' &&
    error.data !== null &&
    'message' in error.data &&
    typeof error.data.message === 'string'
  ) {
    const message = error.data.message.trim()
    if (message) return message
  }

  return 'Unable to change your password. Please try again.'
}

export function ChangeTemporaryPasswordPage() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [changePassword, { isLoading }] = useChangePasswordMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmation: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setErrorMessage(null)

    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }).unwrap()

      tokenStorage.clearTokens()
      dispatch(clearCredentials())
      dispatch(baseApi.util.resetApiState())
      navigate('/login', {
        replace: true,
        state: { message: 'Password changed. Sign in with your new password.' },
      })
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error))
    }
  }

  const temporaryPasswordField = register('currentPassword')
  const newPasswordField = register('newPassword')
  const confirmationField = register('confirmation')

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <div className="mb-6">
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-background text-text-primary">
          <KeyRound size={20} aria-hidden="true" />
        </div>
        <h1 className="text-base font-semibold text-text-primary">Set a new password</h1>
        <p className="mt-1 text-xs text-text-secondary">
          Replace your temporary password before continuing to your workspace.
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={handleSubmit(onSubmit)}
        aria-busy={isLoading}
        noValidate
      >
        <div>
          <label
            htmlFor="temporary-password"
            className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
          >
            Temporary password
          </label>
          <AppInput
            {...temporaryPasswordField}
            id="temporary-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            showPasswordToggle
            onChange={(event) => {
              void temporaryPasswordField.onChange(event)
              setErrorMessage(null)
            }}
            error={errors.currentPassword?.message}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
          >
            New password
          </label>
          <AppInput
            {...newPasswordField}
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            showPasswordToggle
            onChange={(event) => {
              void newPasswordField.onChange(event)
              setErrorMessage(null)
            }}
            error={errors.newPassword?.message}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        <div>
          <label
            htmlFor="new-password-confirmation"
            className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
          >
            Confirm new password
          </label>
          <AppInput
            {...confirmationField}
            id="new-password-confirmation"
            name="confirmation"
            type="password"
            autoComplete="new-password"
            required
            onChange={(event) => {
              void confirmationField.onChange(event)
              setErrorMessage(null)
            }}
            error={errors.confirmation?.message}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        {errorMessage && (
          <AppAlert variant="danger" className="p-3">
            {errorMessage}
          </AppAlert>
        )}

        <AppButton
          type="submit"
          loading={isLoading}
          className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
        >
          Change password
        </AppButton>
      </form>
    </main>
  )
}

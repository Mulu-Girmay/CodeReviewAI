import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, KeyRound } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { useResetPasswordMutation } from '../api/authApi'
import { resetPasswordFormSchema, type ResetPasswordFormValues } from '../schemas/authFormSchemas'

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

  return 'Unable to reset your password. Please try again.'
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [resetPassword, { isLoading }] = useResetPasswordMutation()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '', confirmation: '' },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const navigate = useNavigate()
  const token = searchParams.get('token')

  const password = useWatch({ control, name: 'password' })
  const confirmation = useWatch({ control, name: 'confirmation' })
  const passwordsMatch = confirmation.length > 0 && password === confirmation
  const passwordsMismatch = confirmation.length > 0 && !passwordsMatch

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setErrorMessage(null)

    if (!token) {
      setErrorMessage('This password reset link is missing its token. Request a new link.')
      return
    }

    try {
      const response = await resetPassword({ token, password: values.password }).unwrap()
      setSuccessMessage(response.message)
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error))
    }
  }

  const passwordField = register('password')
  const confirmationField = register('confirmation')

  return (
    <>
      <div className="mb-6">
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-background text-text-primary">
          <KeyRound size={20} aria-hidden="true" />
        </div>
        <h1 className="text-base font-semibold text-text-primary">Reset your password</h1>
        <p className="mt-1 text-xs text-text-secondary">Choose a new password for your account.</p>
      </div>

      {successMessage ? (
        <div className="space-y-4">
          <AppAlert variant="success">{successMessage}</AppAlert>
          <AppButton
            type="button"
            rightIcon={<ArrowRight size={16} aria-hidden="true" />}
            className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
            onClick={() => navigate('/login')}
          >
            Continue to sign in
          </AppButton>
        </div>
      ) : !token ? (
        <div className="space-y-4">
          <AppAlert variant="danger">
            This reset link is missing its token. Request a new password reset link.
          </AppAlert>
          <AppButton
            type="button"
            className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
            onClick={() => navigate('/forgot-password')}
          >
            Request a new reset link
          </AppButton>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit)}
          aria-busy={isLoading}
          noValidate
        >
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              New password
            </label>
            <AppInput
              {...passwordField}
              id="reset-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              showPasswordToggle
              onChange={(event) => {
                void passwordField.onChange(event)
                setErrorMessage(null)
              }}
              error={errors.password?.message}
              className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="reset-password-confirmation"
                className="font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
              >
                Confirm new password
              </label>
              {passwordsMatch && (
                <span className="text-xs font-medium text-success" role="status">
                  Passwords match
                </span>
              )}
            </div>
            <AppInput
              {...confirmationField}
              id="reset-password-confirmation"
              type="password"
              autoComplete="new-password"
              required
              showPasswordToggle
              onChange={(event) => {
                void confirmationField.onChange(event)
                setErrorMessage(null)
              }}
              error={passwordsMismatch ? 'Passwords do not match.' : errors.confirmation?.message}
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
            rightIcon={<ArrowRight size={16} aria-hidden="true" />}
            className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
          >
            Update password
          </AppButton>
        </form>
      )}

      <p className="mt-5 text-center text-xs text-text-secondary">
        <Link
          to="/login"
          className="font-medium text-text-primary underline underline-offset-4 hover:text-primary"
        >
          Back to sign in
        </Link>
      </p>
    </>
  )
}

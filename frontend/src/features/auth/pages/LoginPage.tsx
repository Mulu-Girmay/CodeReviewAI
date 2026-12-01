import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { useLoginMutation } from '../api/authApi'
import { loginFormSchema, type LoginFormValues } from '../schemas/authFormSchemas'

function getLoginErrorMessage(error: unknown): string {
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

  return 'Unable to sign in. Check your email and password, then try again.'
}

export function LoginPage() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [login, { isLoading }] = useLoginMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as { from?: { pathname?: string }; message?: unknown } | null
  const successMessage = typeof locationState?.message === 'string' ? locationState.message : null

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage(null)

    try {
      await login(values).unwrap()
      const from = locationState?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    } catch (error: unknown) {
      setErrorMessage(getLoginErrorMessage(error))
    }
  }

  const emailField = register('email')
  const passwordField = register('password')

  return (
    <>
      <div className="mb-6">
        <h1 className="text-base font-semibold text-text-primary">Sign in</h1>
        <p className="mt-1 text-xs text-text-secondary">Sign in to your developer workspace</p>
      </div>

      {successMessage && <AppAlert variant="success">{successMessage}</AppAlert>}

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
          >
            Email
          </label>
          <AppInput
            {...emailField}
            id="login-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            onChange={(event) => {
              void emailField.onChange(event)
              setErrorMessage(null)
            }}
            error={errors.email?.message}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              Forgot password?
            </Link>
          </div>
          <AppInput
            {...passwordField}
            id="login-password"
            type="password"
            required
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

        {errorMessage && (
          <AppAlert variant="danger" className="p-3">
            {errorMessage}
          </AppAlert>
        )}

        <AppButton
          type="submit"
          loading={isLoading}
          rightIcon={<ArrowRight size={16} aria-hidden="true" />}
          className="h-10 w-full "
        >
          Sign in
        </AppButton>
      </form>

      <p className="mt-5 text-center text-xs text-text-secondary">
        New to CodeReview AI?{' '}
        <Link
          to="/register"
          className="font-medium text-text-primary underline underline-offset-4 hover:text-primary"
        >
          Create an account
        </Link>
      </p>
    </>
  )
}

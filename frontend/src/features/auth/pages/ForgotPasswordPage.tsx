import { useState, type FormEvent } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { useForgotPasswordMutation } from '../api/authApi'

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

  return 'Unable to request a password reset right now. Please try again.'
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(null)
    setErrorMessage(null)

    try {
      const response = await forgotPassword({ email: email.trim() }).unwrap()
      setMessage(response.message)
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error))
    }
  }

  return (
    <>
      <div className="mb-6">
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-background text-text-primary">
          <Mail size={20} aria-hidden="true" />
        </div>
        <h1 className="text-base font-semibold text-text-primary">Forgot your password?</h1>
        <p className="mt-1 text-xs text-text-secondary">
          Enter your email and we’ll send you a link to reset your password.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} aria-busy={isLoading}>
        <div>
          <label
            htmlFor="forgot-password-email"
            className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
          >
            Email
          </label>
          <AppInput
            id="forgot-password-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setMessage(null)
              setErrorMessage(null)
            }}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        {message && <AppAlert variant="info">{message}</AppAlert>}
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
          Send reset link
        </AppButton>
      </form>

      <p className="mt-5 text-center text-xs text-text-secondary">
        Remember your password?{' '}
        <Link
          to="/login"
          className="font-medium text-text-primary underline underline-offset-4 hover:text-primary"
        >
          Sign in
        </Link>
      </p>
    </>
  )
}

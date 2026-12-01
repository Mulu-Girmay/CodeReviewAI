import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, MailCheck } from 'lucide-react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { AppSpinner } from '../../../components/feedback/Spinner/AppSpinner'
import { useResendVerificationEmailMutation, useVerifyEmailMutation } from '../api/authApi'
import { emailFormSchema, type EmailFormValues } from '../schemas/authFormSchemas'

type VerificationState = 'pending' | 'verifying' | 'verified' | 'invalid'

function getErrorMessage(error: unknown, fallback: string): string {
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

  return fallback
}

export function VerificationPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const token = searchParams.get('token')
  const locationState = location.state as { email?: string } | null
  const [verificationState, setVerificationState] = useState<VerificationState>(
    token ? 'verifying' : 'pending',
  )
  const [verificationError, setVerificationError] = useState<string | null>(null)
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null)
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const [resendError, setResendError] = useState<string | null>(null)
  const [verifyEmail] = useVerifyEmailMutation()
  const [resendVerificationEmail, { isLoading: isResending }] = useResendVerificationEmailMutation()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EmailFormValues>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: locationState?.email ?? '' },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const processedToken = useRef<string | null>(null)
  const email = useWatch({ control, name: 'email' })

  useEffect(() => {
    if (!token || processedToken.current === token) return

    processedToken.current = token
    setVerificationState('verifying')
    setVerificationError(null)

    void verifyEmail({ token })
      .unwrap()
      .then((response) => {
        setVerificationMessage(response.message)
        setVerificationState('verified')
      })
      .catch((error: unknown) => {
        setVerificationError(
          getErrorMessage(error, 'This verification link is invalid or has expired.'),
        )
        setVerificationState('invalid')
      })
  }, [token, verifyEmail])

  const onResendSubmit = async (values: EmailFormValues) => {
    setResendError(null)
    setResendMessage(null)

    try {
      const response = await resendVerificationEmail(values).unwrap()
      setResendMessage(response.message)
    } catch (error: unknown) {
      setResendError(getErrorMessage(error, 'Unable to send a verification email right now.'))
    }
  }

  const emailField = register('email')

  return (
    <>
      <div className="mb-6">
        <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-background text-text-primary">
          <MailCheck size={21} aria-hidden="true" />
        </div>
        <h1 className="text-base font-semibold text-text-primary">
          {verificationState === 'verified'
            ? 'Email verified'
            : verificationState === 'verifying'
              ? 'Verifying your email'
              : verificationState === 'invalid'
                ? 'Verification link issue'
                : 'Check your email'}
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          {verificationState === 'verified'
            ? verificationMessage || 'Your account is ready. You can now sign in.'
            : verificationState === 'verifying'
              ? 'Please wait while we confirm your email address.'
              : email
                ? `We sent a verification link to ${email}.`
                : 'Use the link in your verification email to activate your account.'}
        </p>
      </div>

      {verificationState === 'verifying' && (
        <div className="flex items-center gap-2 text-sm text-text-secondary" role="status">
          <AppSpinner size="sm" label="Verifying email" />
          Verifying your email address…
        </div>
      )}

      {verificationState === 'verified' && (
        <div className="space-y-4">
          <AppAlert variant="success">
            {verificationMessage || 'Your email address has been verified successfully.'}
          </AppAlert>
          <AppButton
            type="button"
            rightIcon={<ArrowRight size={16} aria-hidden="true" />}
            className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
            onClick={() => navigate('/login')}
          >
            Continue to sign in
          </AppButton>
        </div>
      )}

      {(verificationState === 'pending' || verificationState === 'invalid') && (
        <div className="space-y-4">
          {verificationError && (
            <AppAlert variant="danger" className="p-3">
              {verificationError}
            </AppAlert>
          )}

          <form className="space-y-3" onSubmit={handleSubmit(onResendSubmit)} noValidate>
            <div>
              <label
                htmlFor="verification-email"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
              >
                Email address
              </label>
              <AppInput
                {...emailField}
                id="verification-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                onChange={(event) => {
                  void emailField.onChange(event)
                  setResendMessage(null)
                  setResendError(null)
                }}
                error={errors.email?.message}
                className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
              />
            </div>

            {resendMessage && <AppAlert variant="info">{resendMessage}</AppAlert>}
            {resendError && (
              <AppAlert variant="danger" className="p-3">
                {resendError}
              </AppAlert>
            )}

            <AppButton
              type="submit"
              loading={isResending}
              className="h-10 w-full !bg-neutral-950 !text-white hover:!bg-neutral-800"
            >
              Resend verification email
            </AppButton>
          </form>
        </div>
      )}

      <p className="mt-5 text-center text-xs text-text-secondary">
        Already verified?{' '}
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

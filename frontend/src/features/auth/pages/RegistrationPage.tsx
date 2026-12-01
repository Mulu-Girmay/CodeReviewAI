import { useState, type FormEvent } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AppAlert } from '../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../components/ui/Badge/AppBadge'
import type { BadgeVariant } from '../../../components/ui/Badge/types'
import { AppButton } from '../../../components/ui/Button/AppButton'
import { AppCheckbox } from '../../../components/ui/Checkbox/AppCheckBox'
import { AppInput } from '../../../components/ui/Input/AppInput'
import { AppProgressBar } from '../../../components/feedback/ProgressBar/AppProgressBar'
import { useRegisterMutation } from '../api/authApi'

const passwordRequirements = [
  { label: 'At least 8 characters', matches: (password: string) => password.length >= 8 },
  {
    label: 'Includes mixed case letters',
    matches: (password: string) => /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
  { label: 'Contains a number', matches: (password: string) => /\d/.test(password) },
  { label: 'Contains a symbol', matches: (password: string) => /[^a-zA-Z0-9]/.test(password) },
]

function getRegistrationErrorMessage(error: unknown): string {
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

  return 'Unable to create your account. Please try again.'
}

export function RegistrationPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [consentGiven, setConsentGiven] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [register, { isLoading }] = useRegisterMutation()
  const navigate = useNavigate()

  const strengthScore = passwordRequirements.filter(({ matches }) => matches(password)).length
  const strengthLabel =
    strengthScore <= 1
      ? 'Weak'
      : strengthScore === 2
        ? 'Fair'
        : strengthScore === 3
          ? 'Good'
          : 'Strong'
  const strengthVariant: BadgeVariant =
    strengthScore <= 1
      ? 'danger'
      : strengthScore === 2
        ? 'warning'
        : strengthScore === 3
          ? 'info'
          : 'success'
  const passwordsMatch = confirmation.length > 0 && password === confirmation
  const confirmationMismatch = confirmation.length > 0 && !passwordsMatch

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage(null)

    const normalizedName = name.trim()
    const normalizedEmail = email.trim()

    if (normalizedName.length < 2) {
      setErrorMessage('Name must contain at least 2 characters.')
      return
    }

    if (!passwordsMatch) {
      setErrorMessage('Passwords do not match.')
      return
    }

    if (!consentGiven) {
      setErrorMessage('Consent to AI processing is required to create an account.')
      return
    }

    try {
      await register({
        name: normalizedName,
        email: normalizedEmail,
        password,
      }).unwrap()
      navigate('/verify-email', { state: { email: normalizedEmail } })
    } catch (error: unknown) {
      setErrorMessage(getRegistrationErrorMessage(error))
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-base font-semibold text-text-primary">Create your account</h1>
        <p className="mt-1 text-xs text-text-secondary">Sign up to your developer workspace</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} aria-busy={isLoading}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              Full name
            </label>
            <AppInput
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setErrorMessage(null)
              }}
              className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              Email
            </label>
            <AppInput
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrorMessage(null)
              }}
              className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="register-password"
              className="font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              Password
            </label>
            {password && (
              <Badge variant={strengthVariant} size="sm" aria-live="polite">
                {strengthLabel}
              </Badge>
            )}
          </div>
          <AppInput
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            showPasswordToggle
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setErrorMessage(null)
            }}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
          {password && (
            <div className="mt-2 space-y-2">
              <AppProgressBar
                value={Math.max(1, strengthScore)}
                max={passwordRequirements.length}
                size="sm"
                label="Password strength"
              />
              <ul className="grid grid-cols-1 gap-x-3 gap-y-1 text-[11px] text-text-secondary sm:grid-cols-2">
                {passwordRequirements.map(({ label, matches }) => {
                  const isMet = matches(password)
                  return (
                    <li
                      key={label}
                      className={`flex items-center gap-1.5 ${isMet ? 'text-success' : ''}`}
                    >
                      <Check
                        size={13}
                        aria-hidden="true"
                        className={isMet ? '' : 'text-text-secondary/50'}
                      />
                      {label}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="register-confirmation"
              className="font-mono text-[10px] font-medium uppercase tracking-wider text-text-secondary"
            >
              Confirm password
            </label>
            {passwordsMatch && (
              <span className="text-xs font-medium text-success" role="status" aria-live="polite">
                Passwords match
              </span>
            )}
            {confirmationMismatch && (
              <span className="text-xs font-medium text-danger" role="status" aria-live="polite">
                Passwords do not match
              </span>
            )}
          </div>
          <AppInput
            id="register-confirmation"
            name="confirmation"
            type="password"
            autoComplete="new-password"
            required
            showPasswordToggle
            value={confirmation}
            error={confirmationMismatch ? 'Passwords do not match' : undefined}
            onChange={(event) => {
              setConfirmation(event.target.value)
              setErrorMessage(null)
            }}
            className="h-10 rounded-md !border-transparent !bg-neutral-100 font-mono text-xs focus:border-border dark:!bg-neutral-800"
          />
        </div>

        <div className="rounded-lg border border-border bg-background p-3">
          <AppCheckbox
            id="ai-processing-consent"
            name="aiProcessingConsent"
            required
            checked={consentGiven}
            onChange={(event) => setConsentGiven(event.target.checked)}
            label="I consent to code submitted for review being processed by this workspace's configured AI provider."
            helperText="Submitted code may be sent to that provider to generate review feedback."
            className="mt-0.5"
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
          Create account
        </AppButton>
      </form>

      <p className="mt-5 text-center text-xs text-text-secondary">
        Already have an account?{' '}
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

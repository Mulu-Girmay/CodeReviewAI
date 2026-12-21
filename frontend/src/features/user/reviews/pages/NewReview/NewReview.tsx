import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Code2, Trash2 } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppAlert } from '../../../../../components/ui/Alert/AppAlert'
import { PageHeader } from '../../../../../components/layout/PageHeader/AppPageHeader'
import { AppButton } from '../../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../../components/ui/Card/AppCard'
import { AppSelect } from '../../../../../components/ui/Selector/AppSelector'
import { AppTabs } from '../../../../../components/ui/Tabs/AppTabs'
import type { TabItem } from '../../../../../components/ui/Tabs/types'
import {
  getDefaultReviewLanguage,
  reviewLanguageOptions,
} from '../../../../shared/settings/reviewPreferences'
import { AppSwitch } from '../../../../../components/ui/Switch/AppSwitch'
import { CodeEditor } from '../../components/CodeEditor'
import { CodeClipboardMenu } from '../../components/CodeClipboardMenu'
import {
  useCreateReviewMutation,
  useGetReviewQuery,
  useGetUserReviewUsageQuery,
} from '../../api/reviewApi'
import {
  MAX_SOURCE_CODE_BYTES,
  reviewSubmissionSchema,
  type ReviewSubmission,
} from '../../schemas/reviewSubmissionSchema'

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

  return 'Unable to submit your code for review. Please try again.'
}

export function NewReviewPage() {
  const [createReview, { isLoading }] = useCreateReviewMutation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editReviewId = searchParams.get('edit') ?? ''
  const { data: editReviewData } = useGetReviewQuery(editReviewId, {
    skip: !editReviewId,
  })
  const { data: usageData } = useGetUserReviewUsageQuery()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    unregister,
    formState: { errors },
  } = useForm<ReviewSubmission>({
    resolver: zodResolver(reviewSubmissionSchema),
    defaultValues: {
      inputType: 'PASTE',
      programmingLanguage: getDefaultReviewLanguage(),
      explanationLevel: 'standard' as const,
      sourceCode: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  const editReview = editReviewData?.data
  useEffect(() => {
    if (!editReview) return

    unregister('fileName')
    setValue('inputType', 'PASTE', { shouldDirty: false })
    setValue('programmingLanguage', editReview.programmingLanguage, { shouldDirty: false })
    setValue('sourceCode', editReview.source?.sourceCode ?? '', {
      shouldDirty: false,
      shouldValidate: true,
    })
  }, [editReview, setValue, unregister])

  const inputType = useWatch({ control, name: 'inputType' })
  const sourceCode = useWatch({ control, name: 'sourceCode' })
  const programmingLanguage = useWatch({ control, name: 'programmingLanguage' })
  const explanationLevel = useWatch({ control, name: 'explanationLevel' })
  const fileNameError = 'fileName' in errors ? errors.fileName : undefined
  const hasSourceCode = sourceCode.trim().length > 0
  const inputTypeField = register('inputType')
  const programmingLanguageField = register('programmingLanguage')
  const sourceCodeField = register('sourceCode')

  const handleInputTypeChange = (value: string) => {
    if (value !== 'PASTE' && value !== 'FILE_UPLOAD') return

    setValue('inputType', value, { shouldDirty: true, shouldValidate: true })
    if (value === 'PASTE') {
      unregister('fileName')
      setSelectedFileName(null)
    }
    clearErrors()
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    if (!file) return

    setSelectedFileName(file.name)
    setValue('fileName', file.name, { shouldDirty: true, shouldValidate: true })
    clearErrors()
    setErrorMessage(null)
    setSuccessMessage(null)

    if (file.size > MAX_SOURCE_CODE_BYTES) {
      setValue('sourceCode', '', { shouldDirty: true })
      setError('sourceCode', {
        type: 'manual',
        message: 'Source code cannot exceed 1 MiB',
      })
      return
    }

    try {
      setValue('sourceCode', await file.text(), {
        shouldDirty: true,
        shouldValidate: true,
      })
    } catch {
      setValue('sourceCode', '', { shouldDirty: true })
      setError('sourceCode', {
        type: 'manual',
        message: 'Unable to read this file. Try another file or paste the source code.',
      })
    }
  }

  const handleClearSource = () => {
    setValue('sourceCode', '', { shouldDirty: true, shouldValidate: true })
    if (inputType === 'FILE_UPLOAD') unregister('fileName')
    if (fileInputRef.current) fileInputRef.current.value = ''
    setSelectedFileName(null)
    clearErrors()
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  const handlePasteSource = (text: string) => {
    setValue('sourceCode', text, { shouldDirty: true, shouldValidate: true })
    clearErrors('sourceCode')
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  const onSubmit = async (values: ReviewSubmission) => {
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const response = await createReview(values).unwrap()
      navigate(`/reviews/${response.data.id}`)
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error))
    }
  }

  const renderReviewPanel = (mode: ReviewSubmission['inputType']) => (
    <div
      className={`grid grid-cols-1 gap-5 ${
        hasSourceCode ? 'lg:grid-cols-[minmax(0,1fr)_21rem]' : ''
      }`}
    >
      <div className="min-w-0 space-y-3">
        {mode === 'FILE_UPLOAD' && (
          <div className="rounded-lg border border-dashed border-border bg-background p-4">
            <label
              htmlFor="review-file"
              className="mb-2 block text-sm font-medium text-text-primary"
            >
              Upload a source file
            </label>
            <input
              id="review-file"
              ref={fileInputRef}
              type="file"
              accept=".js,.jsx,.ts,.tsx,.py,.java,.cs,.go,text/plain"
              onChange={handleFileChange}
              className="block w-full text-sm text-text-secondary file:mr-3 file:rounded-md file:border-0 file:bg-neutral-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-text-primary dark:file:bg-neutral-800"
            />
            {fileNameError?.message && (
              <p className="mt-2 text-sm text-danger">{fileNameError.message}</p>
            )}
          </div>
        )}

        <div className="overflow-hidden rounded-lg border border-border">
          <div className="flex items-center justify-between border-b border-border bg-background px-3 py-2">
            <div className="flex min-w-0 items-center gap-2 text-xs text-text-secondary">
              <Code2 size={14} aria-hidden="true" />
              <span className="truncate">
                {selectedFileName ??
                  `Source code · ${
                    reviewLanguageOptions.find(({ value }) => value === programmingLanguage)?.label
                  }`}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <CodeClipboardMenu
                value={sourceCode}
                copyLabel="Copy source code"
                menuLabel="Source code actions"
                onCut={handleClearSource}
                onPaste={handlePasteSource}
              />
              <AppButton
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 size={14} aria-hidden="true" />}
                disabled={!hasSourceCode && !selectedFileName}
                onClick={handleClearSource}
              >
                Clear
              </AppButton>
            </div>
          </div>
          <CodeEditor
            {...sourceCodeField}
            id="review-source-code"
            rows={24}
            value={sourceCode}
            placeholder={
              mode === 'PASTE'
                ? 'Paste your source code here…'
                : 'Choose a source file or paste its contents here…'
            }
            aria-label="Source code"
            onChange={(event) => {
              void sourceCodeField.onChange(event)
              setErrorMessage(null)
              setSuccessMessage(null)
            }}
            error={errors.sourceCode?.message}
          />
        </div>
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>{sourceCode.split('\n').length} lines</span>
          <span>Maximum 1 MiB</span>
        </div>
      </div>

      <aside className="space-y-4">
        <AppCard padding="md">
          <h2 className="mb-4 text-sm font-semibold text-text-primary">Review settings</h2>
          <AppSelect
            {...programmingLanguageField}
            id="review-programming-language"
            label="Target language"
            options={reviewLanguageOptions}
            placeholder="Select a language"
            required
            error={errors.programmingLanguage?.message}
          />

          <div className="mt-4">
            <AppSwitch
              id="review-explanation-level"
              label="Beginner mode"
              description="Plain-language explanations with analogies"
              checked={explanationLevel === 'beginner'}
              onChange={(e) =>
                setValue('explanationLevel', e.target.checked ? 'beginner' : 'standard', {
                  shouldDirty: true,
                })
              }
            />
          </div>

          <div className="mt-5 rounded-md bg-background p-3">
            <h3 className="text-sm font-medium text-text-primary">Review coverage</h3>
            <p className="mt-1 text-xs leading-5 text-text-secondary">
              Security vulnerabilities, reliability issues, and code quality.
            </p>
          </div>

          <AppButton
            type="submit"
            loading={isLoading}
            leftIcon={<Code2 size={16} aria-hidden="true" />}
            className="mt-5 w-full"
          >
            Analyze code
          </AppButton>
          {usageData && (
            <p className="mt-3 text-xs leading-5 text-text-secondary" aria-live="polite">
              {usageData.data.unlimited
                ? `${usageData.data.used} reviews used today (no daily limit)`
                : `${usageData.data.used} of ${usageData.data.limit} reviews used today`}
            </p>
          )}
          <p className="mt-3 text-xs leading-5 text-text-secondary">
            Your source is submitted to the workspace’s configured review provider.
          </p>
        </AppCard>

        <AppCard padding="md">
          <h2 className="mb-3 text-sm font-semibold text-text-primary">
            Sandbox specs &amp; limits
          </h2>
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-text-secondary">Source size</dt>
              <dd className="mt-1 font-medium text-text-primary">1 MiB max</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Languages</dt>
              <dd className="mt-1 font-medium text-text-primary">6 supported</dd>
            </div>
          </dl>
        </AppCard>
      </aside>
    </div>
  )

  const tabs: TabItem[] = [
    { label: 'Paste code', value: 'PASTE', content: renderReviewPanel('PASTE') },
    { label: 'Upload file', value: 'FILE_UPLOAD', content: renderReviewPanel('FILE_UPLOAD') },
  ]

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="New Code Review"
        description="Analyze source code for security vulnerabilities, reliability issues, and quality."
      />

      {successMessage && <AppAlert variant="success">{successMessage}</AppAlert>}
      {errorMessage && (
        <AppAlert variant="danger" className="p-3">
          {errorMessage}
        </AppAlert>
      )}

      <AppCard padding="md">
        <form onSubmit={handleSubmit(onSubmit)} aria-busy={isLoading} noValidate>
          <input type="hidden" {...inputTypeField} />
          <AppTabs items={tabs} value={inputType} onValueChange={handleInputTypeChange} />
        </form>
      </AppCard>
    </div>
  )
}

import { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Code2,
  Download,
  FileCode2,
  GitCompare,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '../../../../../components/layout/PageHeader/AppPageHeader'
import { AppAlert } from '../../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../../components/ui/Card/AppCard'
import { AppInput } from '../../../../../components/ui/Input/AppInput'
import { AppModal } from '../../../../../components/ui/Modal/AppModal'
import { AppRelativeTime } from '../../../../../components/ui/RelativeTime/AppRelativeTime'
import { AppSelect } from '../../../../../components/ui/Selector/AppSelector'
import { AppTabs } from '../../../../../components/ui/Tabs/AppTabs'
import type { TabItem } from '../../../../../components/ui/Tabs/types'
import { AppSpinner } from '../../../../../components/feedback/Spinner/AppSpinner'
import { CodeEditor } from '../../components/CodeEditor'
import { CodeClipboardMenu } from '../../components/CodeClipboardMenu'
import { DiffViewer } from '../../components/DiffViewer'
import {
  useDeleteReviewMutation,
  useGetReviewQuery,
  useRetryReviewMutation,
  reviewApi,
  type ReviewDetail,
  type ReviewFinding,
  type ReviewStatus,
} from '../../api/reviewApi'
import {
  getReviewErrorMessage,
  getReviewName,
  languageLabels,
  statusPresentation,
} from '../../../dashboard/components/datas'

type Severity = ReviewFinding['severity']
type SeverityFilter = 'ALL' | Severity

const severityOrder: Record<Severity, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  INFO: 4,
}

const severityVariant: Record<Severity, 'danger' | 'warning' | 'info' | 'default'> = {
  CRITICAL: 'danger',
  HIGH: 'danger',
  MEDIUM: 'warning',
  LOW: 'info',
  INFO: 'default',
}

const sortOptions = [
  { value: 'severity', label: 'Severity: highest first' },
  { value: 'line', label: 'Source line: lowest first' },
]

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

  return 'The requested action could not be completed. Please try again.'
}

function formatStatus(status: ReviewStatus): string {
  return statusPresentation[status].label
}

function ReviewStatusIcon({ status, size = 14 }: { status: ReviewStatus; size?: number }) {
  if (status === 'COMPLETED') return <CheckCircle2 size={size} aria-hidden="true" />
  if (status === 'FAILED') return <AlertTriangle size={size} aria-hidden="true" />
  return <Clock3 size={size} aria-hidden="true" />
}

function getFindingLineLabel(finding: ReviewFinding): string {
  if (finding.lineStart === null) return 'Location unavailable'
  if (finding.lineEnd === null || finding.lineEnd === finding.lineStart) {
    return `Line ${finding.lineStart}`
  }
  return `Lines ${finding.lineStart}–${finding.lineEnd}`
}

function exportReview(review: ReviewDetail) {
  const blob = new Blob([JSON.stringify(review, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `review-${review.id}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

function StatusHistory({ review }: { review: ReviewDetail }) {
  const history =
    review.statusHistory.length > 0
      ? review.statusHistory
      : [
          {
            id: `current-${review.id}`,
            previousStatus: null,
            newStatus: review.status,
            reason: null,
            createdAt: review.updatedAt,
          },
        ]

  return (
    <ol className="space-y-3">
      {history.map((transition, index) => {
        const presentation = statusPresentation[transition.newStatus]
        return (
          <li key={transition.id} className="flex items-start gap-3">
            <span className="mt-0.5 rounded-full bg-background p-1.5 text-text-secondary">
              <ReviewStatusIcon status={transition.newStatus} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={presentation.variant} size="sm">
                  {formatStatus(transition.newStatus)}
                </Badge>
                {transition.previousStatus && (
                  <span className="text-xs text-text-secondary">
                    from {formatStatus(transition.previousStatus)}
                  </span>
                )}
              </div>
              {transition.reason && (
                <p className="mt-1 text-xs text-text-secondary">{transition.reason}</p>
              )}
              <AppRelativeTime date={transition.createdAt} className="mt-1 inline-block text-xs" />
            </div>
            {index === history.length - 1 && (
              <span className="sr-only">Current status: {formatStatus(transition.newStatus)}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function FindingCard({
  finding,
  onSelect,
}: {
  finding: ReviewFinding
  onSelect: (finding: ReviewFinding) => void
}) {
  const [suggestedCodeDraft, setSuggestedCodeDraft] = useState(finding.suggestedCode ?? '')
  const clipboardValue = suggestedCodeDraft || `${finding.title}\n${finding.recommendation}`

  return (
    <AppCard padding="md" className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect(finding)}
          className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge variant={severityVariant[finding.severity]} size="sm">
              {finding.severity}
            </Badge>
            <Badge size="sm">{finding.category.replace('_', ' ')}</Badge>
            <span className="text-xs text-text-secondary">{getFindingLineLabel(finding)}</span>
            {finding.locationUnverified && (
              <Badge variant="warning" size="sm">
                Location unverified
              </Badge>
            )}
          </div>
          <span className="sr-only">Show this finding in source</span>
        </button>
        <CodeClipboardMenu
          value={clipboardValue}
          copyLabel={`Copy snippet for ${finding.title}`}
          menuLabel={`Actions for ${finding.title}`}
          onCut={() => setSuggestedCodeDraft('')}
          onPaste={(text) => setSuggestedCodeDraft(text)}
        />
      </div>
      <div>
        <h3 className="font-semibold text-text-primary">{finding.title}</h3>
        <p className="mt-1 text-sm leading-6 text-text-secondary">{finding.description}</p>
      </div>
      {finding.guidelineRefs && finding.guidelineRefs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Based on guidelines">
          <span className="text-xs text-text-secondary">Based on</span>
          {finding.guidelineRefs.map((reference) => (
            <Badge key={reference} variant="info" size="sm">
              {reference}
            </Badge>
          ))}
        </div>
      )}
      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-text-primary">
          Recommendation
        </summary>
        <p className="mt-2 text-sm leading-6 text-text-secondary">{finding.recommendation}</p>
      </details>
      {suggestedCodeDraft && (
        <pre className="overflow-x-auto rounded-md bg-background p-3 font-mono text-xs text-text-primary">
          <code>{suggestedCodeDraft}</code>
        </pre>
      )}
      {finding.explanation && (
        <details>
          <summary className="cursor-pointer text-xs font-medium text-text-secondary">
            Technical explanation
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
            {finding.explanation}
          </p>
        </details>
      )}
    </AppCard>
  )
}

function FixedCodeModal({
  isOpen,
  onClose,
  originalCode,
  fixedCode,
  language,
}: {
  isOpen: boolean
  onClose: () => void
  originalCode: string | null
  fixedCode: string
  language: ReviewDetail['programmingLanguage']
}) {
  const [draft, setDraft] = useState(fixedCode)
  const [prevFixedCode, setPrevFixedCode] = useState(fixedCode)
  const [view, setView] = useState<'diff' | 'full'>('diff')

  if (fixedCode !== prevFixedCode) {
    setPrevFixedCode(fixedCode)
    setDraft(fixedCode)
  }

  return (
    <AppModal
      isOpen={isOpen}
      onClose={onClose}
      title="Fixed code"
      subtitle={`${languageLabels[language]} · Complete corrected code solving all reported issues`}
      size="xl"
      footer={
        <>
          {view === 'full' && draft !== fixedCode && (
            <AppButton type="button" variant="ghost" onClick={() => setDraft(fixedCode)}>
              Reset
            </AppButton>
          )}
          <AppButton type="button" variant="secondary" onClick={onClose}>
            Close
          </AppButton>
        </>
      }
    >
      {/* Tab switcher: diff vs. full revised code */}
      <div className="mb-3 flex gap-2">
        <AppButton
          type="button"
          variant={view === 'diff' ? 'primary' : 'secondary'}
          size="sm"
          leftIcon={<GitCompare size={14} aria-hidden="true" />}
          onClick={() => setView('diff')}
          aria-pressed={view === 'diff'}
        >
          Diff
        </AppButton>
        <AppButton
          type="button"
          variant={view === 'full' ? 'primary' : 'secondary'}
          size="sm"
          leftIcon={<Code2 size={14} aria-hidden="true" />}
          onClick={() => setView('full')}
          aria-pressed={view === 'full'}
        >
          Full revised
        </AppButton>
      </div>

      {view === 'diff' ? (
        originalCode ? (
          <DiffViewer original={originalCode} revised={fixedCode} language={language} />
        ) : (
          <p className="text-sm text-text-secondary">
            Original source code is not available to compare against.
          </p>
        )
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="flex items-center justify-between border-b border-border bg-background px-3 py-2">
            <div className="flex items-center gap-2">
              <Badge variant="success" size="sm">
                All issues resolved
              </Badge>
              <span className="text-xs text-text-secondary">{draft.split('\n').length} lines</span>
            </div>
            <CodeClipboardMenu
              value={draft}
              copyLabel="Copy fixed code"
              menuLabel="Fixed code actions"
              onCut={() => setDraft('')}
              onPaste={(text) => setDraft(text)}
            />
          </div>
          <CodeEditor
            aria-label="Fixed source code"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-[24rem]"
          />
        </div>
      )}
    </AppModal>
  )
}

function ReviewResults({ review }: { review: ReviewDetail }) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('severity')
  const [isFixedCodeOpen, setIsFixedCodeOpen] = useState(false)
  const [historyOverride, setHistoryOverride] = useState<boolean | null>(null)
  const sourceEditorRef = useRef<HTMLTextAreaElement>(null)
  const isHistoryExpanded = historyOverride ?? review.status !== 'COMPLETED'

  const severityCounts = useMemo(
    () =>
      review.findings.reduce<Record<Severity, number>>(
        (counts, finding) => {
          counts[finding.severity] += 1
          return counts
        },
        { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 },
      ),
    [review.findings],
  )

  const findings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    return review.findings
      .filter((finding) => severityFilter === 'ALL' || finding.severity === severityFilter)
      .filter((finding) =>
        normalizedSearch
          ? `${finding.title} ${finding.description} ${finding.category}`
              .toLowerCase()
              .includes(normalizedSearch)
          : true,
      )
      .sort((a, b) =>
        sort === 'line'
          ? (a.lineStart ?? Number.MAX_SAFE_INTEGER) - (b.lineStart ?? Number.MAX_SAFE_INTEGER)
          : severityOrder[a.severity] - severityOrder[b.severity],
      )
  }, [review.findings, search, severityFilter, sort])

  const selectFinding = (finding: ReviewFinding) => {
    const editor = sourceEditorRef.current
    if (!editor || finding.lineStart === null) return

    const sourceLines = review.source?.sourceCode.split(/\r\n|\n|\r/) ?? []
    const lineStart = sourceLines.slice(0, finding.lineStart - 1).join('\n').length
    const lineEnd = lineStart + (sourceLines[finding.lineStart - 1]?.length ?? 0)
    editor.focus()
    editor.setSelectionRange(lineStart, lineEnd)
    editor.scrollTop = Math.max(0, (finding.lineStart - 1) * 24)
  }

  const severityTabs: TabItem[] = [
    { label: `All ${review.findings.length}`, value: 'ALL', content: null },
    ...(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const).map((severity) => ({
      label: `${severity[0]}${severity.slice(1).toLowerCase()} ${severityCounts[severity]}`,
      value: severity,
      content: null,
    })),
  ]

  return (
    <div className="space-y-5">
      {review.status === 'PENDING' || review.status === 'PROCESSING' ? (
        <AppAlert variant="info">
          <span className="inline-flex items-center gap-2">
            <AppSpinner size="sm" label="Analysis in progress" />
            {review.status === 'PENDING'
              ? 'Your review is queued and will start shortly.'
              : 'Analysis is in progress. This page will update automatically.'}
          </span>
        </AppAlert>
      ) : null}

      {review.status === 'FAILED' && (
        <AppAlert variant="danger" title="Review analysis failed">
          {review.failureMessage ||
            'The review could not be completed. You can try running it again.'}
        </AppAlert>
      )}

      {review.summary && (
        <AppCard padding="md">
          <h2 className="text-sm font-semibold text-text-primary">AI assessment</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
            {review.summary}
          </p>
          {review.status === 'COMPLETED' && review.fixedCode && (
            <div className="mt-3 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setIsFixedCodeOpen(true)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <Sparkles size={15} aria-hidden="true" />
                View fixed code that solves all issues →
              </button>
            </div>
          )}
        </AppCard>
      )}

      {!review.summary && review.status === 'COMPLETED' && review.fixedCode && (
        <AppCard padding="md">
          <button
            type="button"
            onClick={() => setIsFixedCodeOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <Sparkles size={15} aria-hidden="true" />
            View fixed code that solves all issues →
          </button>
        </AppCard>
      )}

      <section aria-label="Review findings summary" className="grid gap-3 sm:grid-cols-3">
        <AppCard padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
            Findings
          </p>
          <p className="mt-2 text-2xl font-semibold text-text-primary">{review.findings.length}</p>
        </AppCard>
        <AppCard padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
            Critical / high
          </p>
          <p className="mt-2 text-2xl font-semibold text-danger">
            {severityCounts.CRITICAL + severityCounts.HIGH}
          </p>
        </AppCard>
        <AppCard padding="md">
          <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
            Source lines
          </p>
          <p className="mt-2 text-2xl font-semibold text-text-primary">{review.lineCount}</p>
        </AppCard>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(22rem,0.9fr)]">
        <section className="min-w-0 space-y-4" aria-label="Review findings">
          <div className="flex flex-col gap-3 sm:flex-row">
            <AppInput
              aria-label="Search findings"
              placeholder="Search findings or CVE…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Sort findings"
              options={sortOptions}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-9 min-w-52 text-xs"
            />
          </div>
          <AppTabs
            items={severityTabs}
            value={severityFilter}
            onValueChange={(value) => setSeverityFilter(value as SeverityFilter)}
          />
          {findings.length ? (
            <div className="space-y-3">
              {findings.map((finding) => (
                <FindingCard key={finding.id} finding={finding} onSelect={selectFinding} />
              ))}
            </div>
          ) : (
            <AppCard padding="lg" className="text-center">
              <Check size={22} className="mx-auto text-success" aria-hidden="true" />
              <h3 className="mt-2 font-semibold text-text-primary">
                {review.status === 'COMPLETED' ? 'No findings in this filter' : 'No findings yet'}
              </h3>
              <p className="mt-1 text-sm text-text-secondary">
                {search
                  ? 'Try another search phrase or severity.'
                  : 'Findings will appear here when analysis completes.'}
              </p>
            </AppCard>
          )}
        </section>

        <aside className="space-y-4 xl:sticky xl:top-4">
          <AppCard padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold text-text-primary">
                  {getReviewName(review)}
                </h2>
                <p className="text-xs text-text-secondary">
                  {languageLabels[review.programmingLanguage]} · {review.lineCount} lines
                </p>
              </div>
              <FileCode2 size={16} className="shrink-0 text-text-secondary" aria-hidden="true" />
            </div>
            {review.source ? (
              <CodeEditor
                ref={sourceEditorRef}
                aria-label="Reviewed source code"
                value={review.source.sourceCode}
                readOnly
                className="min-h-[28rem]"
              />
            ) : (
              <div className="p-5 text-sm text-text-secondary">
                Source code is not available for this review.
              </div>
            )}
          </AppCard>
          <AppCard padding="md">
            <button
              type="button"
              aria-expanded={isHistoryExpanded}
              onClick={() => setHistoryOverride(!isHistoryExpanded)}
              className="flex w-full items-center justify-between text-left"
            >
              <h2 className="text-sm font-semibold text-text-primary">Review status history</h2>
              {isHistoryExpanded ? (
                <ChevronDown size={16} className="text-text-secondary" aria-hidden="true" />
              ) : (
                <ChevronRight size={16} className="text-text-secondary" aria-hidden="true" />
              )}
            </button>
            {isHistoryExpanded && (
              <div className="mt-3">
                <StatusHistory review={review} />
              </div>
            )}
          </AppCard>
        </aside>
      </div>

      {review.fixedCode && (
        <FixedCodeModal
          isOpen={isFixedCodeOpen}
          onClose={() => setIsFixedCodeOpen(false)}
          originalCode={review.source?.sourceCode ?? null}
          fixedCode={review.fixedCode}
          language={review.programmingLanguage}
        />
      )}
    </div>
  )
}

export function ReviewDetailsPage() {
  const { reviewId } = useParams()
  const navigate = useNavigate()
  const [actionError, setActionError] = useState<string | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const { data: cachedReview } = reviewApi.endpoints.getReview.useQueryState(reviewId ?? '', {
    skip: !reviewId,
  })
  const cachedStatus = cachedReview?.data.status
  const terminalStatuses: ReviewStatus[] = ['COMPLETED', 'FAILED', 'CANCELLED']
  const shouldPoll = !cachedStatus || !terminalStatuses.includes(cachedStatus)
  const { data, isLoading, isError, error, refetch } = useGetReviewQuery(reviewId ?? '', {
    skip: !reviewId,
    pollingInterval: shouldPoll ? 2500 : 0,
    skipPollingIfUnfocused: true,
  })
  const [retryReview, { isLoading: isRetrying }] = useRetryReviewMutation()
  const [deleteReview, { isLoading: isDeleting }] = useDeleteReviewMutation()

  const review = data?.data
  const handleRetry = async () => {
    if (!reviewId) return
    setActionError(null)
    try {
      await retryReview(reviewId).unwrap()
      void refetch()
    } catch (error: unknown) {
      setActionError(getErrorMessage(error))
    }
  }

  const handleDelete = async () => {
    if (!reviewId) return
    setActionError(null)
    try {
      await deleteReview(reviewId).unwrap()
      navigate('/reviews', { replace: true })
    } catch (error: unknown) {
      setActionError(getErrorMessage(error))
    }
  }

  const handleExport = () => {
    if (review) exportReview(review)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <AppSpinner label="Loading review details" />
      </div>
    )
  }

  if (isError || !review) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <AppAlert variant="danger">{getReviewErrorMessage(error)}</AppAlert>
        <AppButton type="button" variant="secondary" onClick={() => void refetch()}>
          Try again
        </AppButton>
      </div>
    )
  }

  const currentStatus = statusPresentation[review.status]

  return (
    <div className="w-full space-y-5">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to dashboard
      </Link>

      <PageHeader
        title={getReviewName(review)}
        description={`${languageLabels[review.programmingLanguage]} · ${review.lineCount} lines · Submitted ${new Date(review.createdAt).toLocaleString()}`}
        action={
          <div className="flex flex-wrap gap-2">
            <AppButton
              type="button"
              leftIcon={<Code2 size={15} />}
              onClick={() => navigate('/new-review')}
            >
              New review
            </AppButton>
            <AppButton
              type="button"
              variant="secondary"
              leftIcon={<Download size={15} />}
              onClick={handleExport}
            >
              Export
            </AppButton>
            <AppButton
              type="button"
              variant="secondary"
              leftIcon={<RotateCcw size={15} />}
              loading={isRetrying}
              disabled={review.status !== 'FAILED'}
              onClick={() => void handleRetry()}
            >
              Re-run review
            </AppButton>
            <AppButton
              type="button"
              variant="danger"
              leftIcon={<Trash2 size={15} />}
              onClick={() => setIsDeleteOpen(true)}
            >
              Delete
            </AppButton>
          </div>
        }
      />

      <AppCard padding="sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Current status
          </span>
          <Badge variant={currentStatus.variant} className="gap-1">
            <ReviewStatusIcon status={review.status} size={13} />
            {currentStatus.label}
          </Badge>
          {review.reused && (
            <Badge variant="info" className="gap-1">
              Reused earlier result
            </Badge>
          )}
          {review.explanationLevel === 'beginner' && (
            <Badge variant="info" className="gap-1">
              Beginner mode
            </Badge>
          )}
          {review.attemptCount > 0 && (
            <span className="text-xs text-text-secondary">Attempt {review.attemptCount}</span>
          )}
          {review.provider && (
            <span className="text-xs text-text-secondary">
              Provider: {review.provider}
              {review.model ? ` · ${review.model}` : ''}
            </span>
          )}
          <span className="ml-auto text-xs text-text-secondary">
            Retained until <AppRelativeTime date={review.expiresAt} />
          </span>
        </div>
      </AppCard>

      {actionError && <AppAlert variant="danger">{actionError}</AppAlert>}

      <ReviewResults review={review} />

      <AppModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete this review?"
        description="This permanently removes the review, source code, findings, and status history."
        footer={
          <>
            <AppButton
              type="button"
              variant="secondary"
              disabled={isDeleting}
              onClick={() => setIsDeleteOpen(false)}
            >
              Cancel
            </AppButton>
            <AppButton
              type="button"
              variant="danger"
              loading={isDeleting}
              onClick={() => void handleDelete()}
            >
              Delete review
            </AppButton>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          This action cannot be undone. The review will be removed from your history.
        </p>
      </AppModal>
    </div>
  )
}

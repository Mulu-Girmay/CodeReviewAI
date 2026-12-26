import { useEffect, useMemo, useRef, useState } from 'react'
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
  History,
  LocateFixed,
  MoreVertical,
  Pencil,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppAlert } from '../../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../../components/ui/Card/AppCard'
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

const severityDotClass: Record<Severity, string> = {
  CRITICAL: 'bg-red-600 dark:bg-red-500',
  HIGH: 'bg-red-500 dark:bg-red-400',
  MEDIUM: 'bg-amber-500 dark:bg-amber-400',
  LOW: 'bg-blue-500 dark:bg-blue-400',
  INFO: 'bg-neutral-400 dark:bg-neutral-500',
}

const severityList: readonly Severity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']

const sortOptions = [
  { value: 'severity', label: 'Severity' },
  { value: 'line', label: 'Line number' },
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
  if (finding.lineStart === null) return 'No line'
  if (finding.lineEnd === null || finding.lineEnd === finding.lineStart) {
    return `L${finding.lineStart}`
  }
  return `L${finding.lineStart}–${finding.lineEnd}`
}

const languageExtensions: Record<ReviewDetail['programmingLanguage'], string> = {
  JAVASCRIPT: 'js',
  TYPESCRIPT: 'ts',
  PYTHON: 'py',
  JAVA: 'java',
  CSHARP: 'cs',
  GO: 'go',
}

function getFixedFileName(
  review: Pick<ReviewDetail, 'id' | 'fileName' | 'programmingLanguage'>,
): string {
  if (review.fileName) {
    const baseName = review.fileName.split('/').pop() || review.fileName
    return `fixed-${baseName}`
  }
  return `fixed-${review.id}.${languageExtensions[review.programmingLanguage]}`
}

function downloadTextFile(content: string, fileName: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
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
    <ol className="divide-y divide-border/70">
      {history.map((transition, index) => {
        const presentation = statusPresentation[transition.newStatus]
        return (
          <li
            key={transition.id}
            className="flex items-center justify-between gap-3 py-2.5 text-xs"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-background text-text-secondary">
                <ReviewStatusIcon status={transition.newStatus} size={13} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={presentation.variant} size="sm">
                    {formatStatus(transition.newStatus)}
                  </Badge>
                  {transition.previousStatus && (
                    <span className="text-text-secondary">
                      ← {formatStatus(transition.previousStatus)}
                    </span>
                  )}
                </div>
                {transition.reason && (
                  <p className="mt-0.5 truncate text-text-secondary">{transition.reason}</p>
                )}
              </div>
            </div>
            <AppRelativeTime date={transition.createdAt} className="shrink-0 text-[11px]" />
            {index === history.length - 1 && (
              <span className="sr-only">Current status: {formatStatus(transition.newStatus)}</span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function FindingRow({
  finding,
  isSelected,
  onSelect,
}: {
  finding: ReviewFinding
  isSelected: boolean
  onSelect: (finding: ReviewFinding) => void
}) {
  const [suggestedCodeDraft, setSuggestedCodeDraft] = useState(finding.suggestedCode ?? '')
  const clipboardValue = suggestedCodeDraft || `${finding.title}\n${finding.recommendation}`

  return (
    <article
      className={`border-b border-border p-4 transition-colors last:border-b-0 ${
        isSelected ? 'bg-background/90' : 'hover:bg-background/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(finding)}
          className="group flex min-w-0 flex-1 items-start gap-2.5 text-left"
        >
          <span
            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${severityDotClass[finding.severity]}`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold leading-5 text-text-primary group-hover:underline">
              {finding.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge variant={severityVariant[finding.severity]} size="sm">
                {finding.severity}
              </Badge>
              <span className="text-[11px] font-medium text-text-secondary">
                {finding.category.replace('_', ' ')}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-background px-1.5 py-0.5 font-mono text-[11px] text-text-secondary ring-1 ring-border">
                <LocateFixed size={10} aria-hidden="true" />
                {getFindingLineLabel(finding)}
              </span>
              {finding.locationUnverified && (
                <Badge variant="warning" size="sm">
                  Unverified
                </Badge>
              )}
            </div>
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

      <p className="mt-2.5 pl-5 text-xs leading-5 text-text-secondary">{finding.description}</p>

      {finding.guidelineRefs && finding.guidelineRefs.length > 0 && (
        <div
          className="mt-2 flex flex-wrap items-center gap-1.5 pl-5"
          aria-label="Based on guidelines"
        >
          <span className="text-[11px] text-text-secondary">Based on</span>
          {finding.guidelineRefs.map((reference) => (
            <Badge key={reference} variant="info" size="sm">
              {reference}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-3 space-y-2 pl-5">
        {suggestedCodeDraft && (
          <pre className="overflow-x-auto rounded-md border border-border bg-background p-2.5 font-mono text-[11px] leading-5 text-text-primary">
            <code>{suggestedCodeDraft}</code>
          </pre>
        )}

        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-text-primary">
            <ChevronRight
              size={13}
              aria-hidden="true"
              className="text-text-secondary transition-transform group-open:rotate-90"
            />
            Recommendation
          </summary>
          <p className="mt-1.5 pl-4 text-xs leading-5 text-text-secondary">
            {finding.recommendation}
          </p>
        </details>

        {finding.explanation && (
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-text-secondary hover:text-text-primary">
              <ChevronRight
                size={13}
                aria-hidden="true"
                className="transition-transform group-open:rotate-90"
              />
              Technical explanation
            </summary>
            <p className="mt-1.5 whitespace-pre-wrap pl-4 text-xs leading-5 text-text-secondary">
              {finding.explanation}
            </p>
          </details>
        )}
      </div>
    </article>
  )
}

function FixedCodeModal({
  isOpen,
  onClose,
  originalCode,
  fixedCode,
  language,
  fileName,
}: {
  isOpen: boolean
  onClose: () => void
  originalCode: string | null
  fixedCode: string
  language: ReviewDetail['programmingLanguage']
  fileName: string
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
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-border bg-background p-1">
          <AppButton
            type="button"
            variant={view === 'diff' ? 'primary' : 'ghost'}
            size="sm"
            leftIcon={<GitCompare size={14} aria-hidden="true" />}
            onClick={() => setView('diff')}
            aria-pressed={view === 'diff'}
          >
            Diff
          </AppButton>
          <AppButton
            type="button"
            variant={view === 'full' ? 'primary' : 'ghost'}
            size="sm"
            leftIcon={<Code2 size={14} aria-hidden="true" />}
            onClick={() => setView('full')}
            aria-pressed={view === 'full'}
          >
            Full revised
          </AppButton>
        </div>
        <span className="text-xs text-text-secondary">
          {view === 'diff'
            ? 'Syntax-highlighted unified diff'
            : `${draft.split('\n').length} lines`}
        </span>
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
            <div className="flex items-center gap-1">
              <AppButton
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Download size={14} aria-hidden="true" />}
                onClick={() => downloadTextFile(draft, fileName)}
              >
                Download
              </AppButton>
              <CodeClipboardMenu
                value={draft}
                copyLabel="Copy fixed code"
                menuLabel="Fixed code actions"
                onCut={() => setDraft('')}
                onPaste={(text) => setDraft(text)}
              />
            </div>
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

function SourceCodeActionsMenu({
  canRetry,
  isRetrying,
  onEdit,
  onDelete,
  onRetry,
}: {
  canRetry: boolean
  isRetrying: boolean
  onEdit: () => void
  onDelete: () => void
  onRetry: () => void
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label="Source code actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-text-secondary transition-colors hover:bg-neutral-100 hover:text-text-primary dark:hover:bg-neutral-800"
      >
        <MoreVertical size={14} aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Source code actions"
          className="absolute right-0 top-full z-30 mt-1.5 w-36 overflow-hidden rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onEdit()
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-text-primary hover:bg-background"
          >
            <Pencil size={13} aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!canRetry || isRetrying}
            onClick={() => {
              setOpen(false)
              onRetry()
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw
              size={13}
              aria-hidden="true"
              className={isRetrying ? 'animate-spin' : undefined}
            />
            Refresh
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-danger hover:bg-background"
          >
            <Trash2 size={13} aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

function ReviewResults({
  review,
  isRetrying,
  onRetry,
  onEdit,
  onDelete,
}: {
  review: ReviewDetail
  isRetrying: boolean
  onRetry: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('ALL')
  const [sort, setSort] = useState('severity')
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null)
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

  const criticalHighCount = severityCounts.CRITICAL + severityCounts.HIGH

  const findings = useMemo(() => {
    return review.findings
      .filter((finding) => severityFilter === 'ALL' || finding.severity === severityFilter)
      .sort((a, b) =>
        sort === 'line'
          ? (a.lineStart ?? Number.MAX_SAFE_INTEGER) - (b.lineStart ?? Number.MAX_SAFE_INTEGER)
          : severityOrder[a.severity] - severityOrder[b.severity],
      )
  }, [review.findings, severityFilter, sort])

  const selectFinding = (finding: ReviewFinding) => {
    setSelectedFindingId(finding.id)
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
    ...severityList.map((severity) => ({
      label: `${severity[0]}${severity.slice(1).toLowerCase()} ${severityCounts[severity]}`,
      value: severity,
      content: null,
    })),
  ]

  return (
    <div className="space-y-4">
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

      {/* Compact inline summary & CTA ribbon */}
      {(review.summary || (review.status === 'COMPLETED' && review.fixedCode)) && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
              <span className="inline-flex items-center gap-1 font-semibold text-text-primary">
                <Sparkles size={13} aria-hidden="true" />
                Summary
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{review.findings.length} findings</span>
              <span aria-hidden="true">·</span>
              <span
                className={`tabular-nums ${criticalHighCount > 0 ? 'font-medium text-danger' : ''}`}
              >
                {criticalHighCount} critical/high
              </span>
              {review.provider && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {review.provider}
                    {review.model ? ` (${review.model})` : ''}
                  </span>
                </>
              )}
            </div>
            {review.summary && (
              <p className="text-sm leading-6 text-text-primary">{review.summary}</p>
            )}
          </div>

          {review.status === 'COMPLETED' && review.fixedCode && (
            <AppButton
              type="button"
              size="sm"
              className="w-fit shrink-0 whitespace-nowrap"
              leftIcon={<GitCompare size={14} aria-hidden="true" />}
              onClick={() => setIsFixedCodeOpen(true)}
            >
              View fixed code
            </AppButton>
          )}
        </div>
      )}

      {/* IDE split-pane workspace: Source code LEFT, Issues inspector RIGHT */}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(24rem,0.85fr)]">
        {/* LEFT: Code window + docked collapsible status history */}
        <div className="min-w-0 space-y-3 xl:sticky xl:top-4">
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <FileCode2 size={15} className="shrink-0 text-text-secondary" aria-hidden="true" />
                <span className="truncate font-mono text-xs font-medium text-text-primary">
                  {getReviewName(review)}
                </span>
                <Badge size="sm">{languageLabels[review.programmingLanguage]}</Badge>
                <span className="hidden shrink-0 text-[11px] tabular-nums text-text-secondary sm:inline">
                  {review.lineCount} lines
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <div className="group/tooltip relative">
                  <button
                    type="button"
                    aria-label="Re-run review"
                    title="Re-run review"
                    disabled={review.status !== 'FAILED' || isRetrying}
                    onClick={onRetry}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-text-secondary transition-colors hover:bg-neutral-100 hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-neutral-800"
                  >
                    <RotateCcw
                      size={13}
                      aria-hidden="true"
                      className={isRetrying ? 'animate-spin' : undefined}
                    />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute right-0 top-full z-20 mt-1.5 whitespace-nowrap rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-sm transition-opacity group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100 dark:bg-neutral-100 dark:text-neutral-900"
                  >
                    {review.status === 'FAILED'
                      ? 'Re-run review'
                      : 'Re-run available for failed reviews'}
                  </span>
                </div>

                <SourceCodeActionsMenu
                  canRetry={review.status === 'FAILED'}
                  isRetrying={isRetrying}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onRetry={onRetry}
                />
              </div>
            </div>

            {review.source ? (
              <CodeEditor
                ref={sourceEditorRef}
                aria-label="Reviewed source code"
                value={review.source.sourceCode}
                readOnly
                className="min-h-[34rem]"
              />
            ) : (
              <div className="p-6 text-sm text-text-secondary">
                Source code is not available for this review.
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-surface px-4 py-3">
            <button
              type="button"
              aria-expanded={isHistoryExpanded}
              onClick={() => setHistoryOverride(!isHistoryExpanded)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="inline-flex items-center gap-2">
                <History size={14} className="text-text-secondary" aria-hidden="true" />
                <h2 className="text-xs font-semibold uppercase tracking-wide text-text-primary">
                  Review status history
                </h2>
                <span className="rounded bg-background px-1.5 py-0.5 text-[11px] tabular-nums text-text-secondary">
                  {review.statusHistory.length || 1}
                </span>
              </span>
              {isHistoryExpanded ? (
                <ChevronDown size={15} className="text-text-secondary" aria-hidden="true" />
              ) : (
                <ChevronRight size={15} className="text-text-secondary" aria-hidden="true" />
              )}
            </button>
            {isHistoryExpanded && (
              <div className="mt-2 border-t border-border/70 pt-2">
                <StatusHistory review={review} />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Issues inspector rail */}
        <section
          aria-label="Review findings"
          className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface"
        >
          <div className="space-y-2.5 border-b border-border bg-background/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-text-primary">
                  Findings inspector
                </h2>
                <span className="rounded bg-background px-1.5 py-0.5 text-[11px] tabular-nums text-text-secondary">
                  {findings.length}
                </span>
              </div>
              <AppSelect
                aria-label="Sort findings"
                options={sortOptions}
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-7 w-28 text-xs"
              />
            </div>

            <AppTabs
              items={severityTabs}
              value={severityFilter}
              onValueChange={(value) => setSeverityFilter(value as SeverityFilter)}
            />
          </div>

          {findings.length ? (
            <div className="max-h-[42rem] overflow-y-auto">
              {findings.map((finding) => (
                <FindingRow
                  key={finding.id}
                  finding={finding}
                  isSelected={selectedFindingId === finding.id}
                  onSelect={selectFinding}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-background">
                <Check size={18} className="text-success" aria-hidden="true" />
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-text-primary">
                {review.status === 'COMPLETED' ? 'No findings in this filter' : 'No findings yet'}
              </h3>
              <p className="mt-1 text-xs text-text-secondary">
                {severityFilter !== 'ALL'
                  ? 'Try another severity filter.'
                  : 'Findings will appear here when analysis completes.'}
              </p>
            </div>
          )}
        </section>
      </div>

      {review.fixedCode && (
        <FixedCodeModal
          isOpen={isFixedCodeOpen}
          onClose={() => setIsFixedCodeOpen(false)}
          originalCode={review.source?.sourceCode ?? null}
          fixedCode={review.fixedCode}
          language={review.programmingLanguage}
          fileName={getFixedFileName(review)}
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

  const handleDownloadFixedCode = () => {
    if (review?.fixedCode) {
      downloadTextFile(review.fixedCode, getFixedFileName(review))
    }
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
      <AppCard padding="lg" className="mx-auto max-w-2xl space-y-4">
        <AppAlert variant="danger">{getReviewErrorMessage(error)}</AppAlert>
        <AppButton type="button" variant="secondary" onClick={() => void refetch()}>
          Try again
        </AppButton>
      </AppCard>
    )
  }

  const currentStatus = statusPresentation[review.status]

  return (
    <div className="w-full space-y-4">
      {/* Compact single-bar IDE header */}
      <header className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-surface text-text-secondary transition-colors hover:text-text-primary"
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </Link>
            <h1 className="truncate text-lg font-semibold tracking-tight text-text-primary">
              {getReviewName(review)}
            </h1>
            <Badge variant={currentStatus.variant} className="gap-1">
              <ReviewStatusIcon status={review.status} size={12} />
              {currentStatus.label}
            </Badge>
            {review.reused && (
              <Badge variant="info" size="sm">
                Reused earlier result
              </Badge>
            )}
            {review.explanationLevel === 'beginner' && (
              <Badge variant="info" size="sm">
                Beginner mode
              </Badge>
            )}
          </div>
          <p className="flex flex-wrap items-center gap-2 pl-9 text-xs text-text-secondary">
            <span>{languageLabels[review.programmingLanguage]}</span>
            <span aria-hidden="true">·</span>
            <span>Submitted {new Date(review.createdAt).toLocaleString()}</span>
            {review.attemptCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Attempt {review.attemptCount}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              Retained until <AppRelativeTime date={review.expiresAt} />
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pl-9 lg:pl-0">
          <AppButton
            type="button"
            size="sm"
            leftIcon={<Code2 size={14} />}
            onClick={() => navigate('/new-review')}
          >
            New review
          </AppButton>
          <AppButton
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Download size={14} />}
            disabled={!review.fixedCode}
            onClick={handleDownloadFixedCode}
          >
            Download fixed code
          </AppButton>
        </div>
      </header>

      {actionError && <AppAlert variant="danger">{actionError}</AppAlert>}

      <ReviewResults
        review={review}
        isRetrying={isRetrying}
        onRetry={() => void handleRetry()}
        onEdit={() => navigate(`/new-review?edit=${review.id}`)}
        onDelete={() => setIsDeleteOpen(true)}
      />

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

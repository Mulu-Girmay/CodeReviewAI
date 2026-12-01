import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Code2,
  FileCode2,
  Search,
  XCircle,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '../../../../../components/layout/PageHeader/AppPageHeader'
import { AppAlert } from '../../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../../components/ui/Card/AppCard'
import { AppInput } from '../../../../../components/ui/Input/AppInput'
import { AppRelativeTime } from '../../../../../components/ui/RelativeTime/AppRelativeTime'
import { AppSelect } from '../../../../../components/ui/Selector/AppSelector'
import { AppTable } from '../../../../../components/ui/Table/AppTable'
import type { AppTableColumn } from '../../../../../components/ui/Table/types'
import {
  EMPTY_REVIEWS,
  getReviewErrorMessage,
  getReviewName,
  getSummary,
  languageLabels,
  languageOptions,
  statusPresentation,
} from '../../../dashboard/components/datas'
import { useGetReviewsQuery, type ReviewListItem, type ReviewStatus } from '../../api/reviewApi'

const PAGE_SIZE = 10
const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...Object.entries(statusPresentation).map(([value, presentation]) => ({
    value,
    label: presentation.label,
  })),
]

function isReviewStatus(value: string): value is ReviewStatus {
  return Object.hasOwn(statusPresentation, value)
}

function ReviewTarget({ review }: { review: ReviewListItem }) {
  const Icon = review.inputType === 'FILE_UPLOAD' ? FileCode2 : Code2

  return (
    <Link
      to={`/reviews/${review.id}`}
      className="flex min-w-48 items-start gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="mt-0.5 rounded-md bg-background p-2 text-text-secondary">
        <Icon size={15} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-medium text-text-primary">
          {getReviewName(review)}
        </span>
        <span className="mt-1 block line-clamp-2 text-xs text-text-secondary">
          {review.lineCount} lines · {getSummary(review)}
        </span>
      </span>
    </Link>
  )
}

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const presentation = statusPresentation[status]
  const icon =
    status === 'COMPLETED' ? (
      <CheckCircle2 size={12} aria-hidden="true" />
    ) : status === 'FAILED' ? (
      <AlertTriangle size={12} aria-hidden="true" />
    ) : status === 'CANCELLED' ? (
      <XCircle size={12} aria-hidden="true" />
    ) : (
      <Clock3 size={12} aria-hidden="true" />
    )

  return (
    <Badge variant={presentation.variant} size="sm" className="gap-1">
      {icon}
      {presentation.label}
    </Badge>
  )
}

export function HistoryPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [language, setLanguage] = useState('all')
  const [status, setStatus] = useState<ReviewStatus | 'all'>('all')
  const { data, isLoading, isError, error, refetch } = useGetReviewsQuery({
    page,
    limit: PAGE_SIZE,
    ...(status === 'all' ? {} : { status }),
  })

  const reviews = data?.data.reviews ?? EMPTY_REVIEWS
  const totalReviews = data?.data.pagination.total ?? 0
  const normalizedSearch = search.trim().toLowerCase()
  const filteredReviews = useMemo(
    () =>
      reviews
        .filter((review) => language === 'all' || review.programmingLanguage === language)
        .filter(
          (review) =>
            !normalizedSearch ||
            `${getReviewName(review)} ${review.summary ?? ''} ${review.id}`
              .toLowerCase()
              .includes(normalizedSearch),
        ),
    [language, normalizedSearch, reviews],
  )
  const hasActiveFilters = Boolean(normalizedSearch) || language !== 'all' || status !== 'all'

  const columns: AppTableColumn<ReviewListItem>[] = [
    {
      key: 'target',
      title: 'Target / source',
      render: (review) => <ReviewTarget review={review} />,
      className: 'min-w-64',
    },
    {
      key: 'programmingLanguage',
      title: 'Language',
      render: (review) => <Badge size="sm">{languageLabels[review.programmingLanguage]}</Badge>,
    },
    {
      key: 'status',
      title: 'Status',
      render: (review) => <ReviewStatusBadge status={review.status} />,
    },
    {
      key: 'summary',
      title: 'Summary',
      render: (review) => (
        <span className="line-clamp-2 max-w-64 text-xs text-text-secondary">
          {getSummary(review)}
        </span>
      ),
      className: 'min-w-48',
    },
    {
      key: 'createdAt',
      title: 'Submitted',
      render: (review) => (
        <AppRelativeTime
          date={review.createdAt}
          className="whitespace-nowrap text-xs"
          title={new Date(review.createdAt).toLocaleString()}
        />
      ),
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <PageHeader
        title="Review history"
        description="Browse and revisit code reviews you have submitted."
        action={
          <AppButton
            type="button"
            leftIcon={<Code2 size={16} aria-hidden="true" />}
            onClick={() => navigate('/new-review')}
          >
            Start new review
          </AppButton>
        }
      />

      {isError && (
        <AppAlert variant="danger" onClose={() => void refetch()}>
          {getReviewErrorMessage(error)}
        </AppAlert>
      )}

      <AppCard padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-border p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">All reviews</h2>
            <Badge size="sm">{totalReviews} total</Badge>
          </div>
          <div className="flex flex-col gap-2 lg:flex-row">
            <AppInput
              aria-label="Search this page"
              placeholder="Search this page…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              startIcon={<Search size={15} aria-hidden="true" />}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by language"
              options={languageOptions}
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="h-9 min-w-40 text-xs"
            />
            <AppSelect
              aria-label="Filter by status"
              options={statusOptions}
              value={status}
              onChange={(event) => {
                const value = event.target.value
                if (value === 'all' || isReviewStatus(value)) {
                  setStatus(value)
                  setPage(1)
                }
              }}
              className="h-9 min-w-40 text-xs"
            />
          </div>
          <p className="text-xs text-text-secondary">
            Search and language filters apply to the currently loaded page.
          </p>
        </div>

        <AppTable
          columns={columns}
          data={filteredReviews}
          rowKey="id"
          loading={isLoading}
          loadingRowCount={PAGE_SIZE}
          emptyMessage={hasActiveFilters ? 'No matching reviews on this page' : 'No reviews yet'}
          emptyDescription={
            hasActiveFilters
              ? 'Try another search or filter, or browse a different page.'
              : 'Submitted code reviews will appear here.'
          }
          emptyIcon={<Code2 size={26} aria-hidden="true" />}
          ariaLabel="Review history"
          dense
          pagination={{
            page: page - 1,
            rowsPerPage: PAGE_SIZE,
            total: totalReviews,
            onPageChange: (nextPage) => setPage(nextPage + 1),
          }}
        />
      </AppCard>
    </div>
  )
}

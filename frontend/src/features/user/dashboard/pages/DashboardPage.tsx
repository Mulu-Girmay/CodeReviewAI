import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Braces,
  CheckCircle2,
  Clock3,
  Code2,
  FileCode2,
  History,
  Search,
  ShieldAlert,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../../../app/store/hooks'
import { PageHeader } from '../../../../components/layout/PageHeader/AppPageHeader'
import { AppAlert } from '../../../../components/ui/Alert/AppAlert'
import { Badge } from '../../../../components/ui/Badge/AppBadge'
import { AppButton } from '../../../../components/ui/Button/AppButton'
import { AppCard } from '../../../../components/ui/Card/AppCard'
import { AppInput } from '../../../../components/ui/Input/AppInput'
import { AppRelativeTime } from '../../../../components/ui/RelativeTime/AppRelativeTime'
import { AppSelect } from '../../../../components/ui/Selector/AppSelector'
import { AppStatCard } from '../../../../components/ui/StatCard/AppStatCard'
import { AppTable } from '../../../../components/ui/Table/AppTable'
import type { AppTableColumn } from '../../../../components/ui/Table/types'
import {
  useGetReviewsQuery,
  type ReviewLanguage,
  type ReviewListItem,
} from '../../reviews/api/reviewApi'
import {
  EMPTY_REVIEWS,
  getReviewErrorMessage,
  getReviewName,
  getSummary,
  languageLabels,
  languageOptions,
  statusPresentation,
} from '../components/datas'

function ReviewTarget({ review }: { review: ReviewListItem }) {
  const Icon = review.inputType === 'FILE_UPLOAD' ? FileCode2 : Code2

  return (
    <div className="flex min-w-48 items-start gap-3">
      <span className="mt-0.5 rounded-md bg-background p-2 text-text-secondary">
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-text-primary">{getReviewName(review)}</p>
        <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
          {review.lineCount} lines · {getSummary(review)}
        </p>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user)
  const [search, setSearch] = useState('')
  const [language, setLanguage] = useState('all')
  const { data, isLoading, isError, error, refetch } = useGetReviewsQuery({ page: 1, limit: 20 })
  const navigate = useNavigate()

  const recentReviews = data?.data.reviews ?? EMPTY_REVIEWS
  const totalReviews = data?.data.pagination.total ?? 0

  const filteredReviews = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return recentReviews
      .filter((review) => language === 'all' || review.programmingLanguage === language)
      .filter((review) => {
        if (!normalizedSearch) return true
        return `${getReviewName(review)} ${review.summary ?? ''} ${review.id}`
          .toLowerCase()
          .includes(normalizedSearch)
      })
      .slice(0, 5)
  }, [language, recentReviews, search])

  const failedReviews = recentReviews.filter((review) => review.status === 'FAILED').length
  const languageCounts = recentReviews.reduce<Partial<Record<ReviewLanguage, number>>>(
    (counts, review) => {
      counts[review.programmingLanguage] = (counts[review.programmingLanguage] ?? 0) + 1
      return counts
    },
    {},
  )
  const topLanguage = (Object.keys(languageCounts) as ReviewLanguage[]).sort(
    (a, b) => (languageCounts[b] ?? 0) - (languageCounts[a] ?? 0),
  )[0]
  const averageLines = recentReviews.length
    ? (
        recentReviews.reduce((sum, review) => sum + review.lineCount, 0) / recentReviews.length
      ).toFixed(1)
    : '—'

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
      title: 'Review status',
      render: (review) => {
        const status = statusPresentation[review.status]
        const Icon =
          review.status === 'COMPLETED'
            ? CheckCircle2
            : review.status === 'FAILED'
              ? AlertTriangle
              : Clock3
        return (
          <Badge variant={status.variant} size="sm" className="gap-1">
            <Icon size={12} aria-hidden="true" />
            {status.label}
          </Badge>
        )
      },
    },
    {
      key: 'summary',
      title: 'Review summary',
      render: (review) => (
        <span className="line-clamp-2 max-w-56 text-xs text-text-secondary">
          {getSummary(review)}
        </span>
      ),
      className: 'min-w-48',
    },
    {
      key: 'createdAt',
      title: 'Timestamp',
      render: (review) => <AppRelativeTime date={review.createdAt} />,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Here is an overview of your automated code reviews across your workspace."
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
        <AppAlert
          variant="danger"
          onClose={() => {
            void refetch()
          }}
        >
          {getReviewErrorMessage(error)}
        </AppAlert>
      )}

      <section aria-label="Review overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AppStatCard
          title="Total reviews"
          value={isLoading ? '—' : totalReviews}
          icon={<Braces size={18} aria-hidden="true" />}
          description="Across your workspace"
        />
        <AppStatCard
          title="Failed reviews"
          value={isLoading ? '—' : failedReviews}
          icon={<ShieldAlert size={18} aria-hidden="true" />}
          description="In the latest 20 reviews"
        />
        <AppStatCard
          title="Top language"
          value={isLoading ? '—' : topLanguage ? languageLabels[topLanguage] : '—'}
          icon={<Code2 size={18} aria-hidden="true" />}
          description={
            topLanguage
              ? `${languageCounts[topLanguage]} of the latest 20 reviews`
              : 'No reviews yet'
          }
        />
        <AppStatCard
          title="Average lines / review"
          value={isLoading ? '—' : averageLines}
          icon={<FileCode2 size={18} aria-hidden="true" />}
          description="Latest 20 reviews"
        />
      </section>

      <AppCard padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-text-primary">Recent reviews</h2>
            <Badge size="sm">
              Showing {filteredReviews.length} of {totalReviews}
            </Badge>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <AppInput
              aria-label="Search reviews"
              placeholder="Filter by target or summary…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              startIcon={<Search size={15} />}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by language"
              options={languageOptions}
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              className="h-9 min-w-36 text-xs"
            />
            <Link
              to="/history"
              className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md px-3 text-sm font-medium text-text-primary hover:bg-background"
            >
              <History size={15} aria-hidden="true" />
              Full history
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </AppCard>
      <AppTable
        columns={columns}
        data={filteredReviews}
        rowKey="id"
        loading={isLoading}
        loadingRowCount={5}
        emptyMessage={search || language !== 'all' ? 'No matching reviews' : 'No reviews yet'}
        emptyDescription={
          search || language !== 'all'
            ? 'Try changing your search or language filter.'
            : 'Start a code review to see it appear here.'
        }
        emptyIcon={<Code2 size={26} />}
        ariaLabel="Recent code reviews"
        dense
      />
    </div>
  )
}

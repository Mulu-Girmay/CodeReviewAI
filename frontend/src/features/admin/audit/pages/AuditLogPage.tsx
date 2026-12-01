import { useState } from 'react'
import { Activity, Download, FileJson, Search, ShieldAlert, UsersRound } from 'lucide-react'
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
import { useGetAuditLogsQuery, type AuditLogRecord } from '../../api/adminApi'

const PAGE_SIZE = 10
const DATE_RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
]
const ACTION_OPTIONS = [
  { value: 'all', label: 'All actions' },
  { value: 'USER_CREATED', label: 'User created' },
  { value: 'USER_PROFILE_UPDATED', label: 'User profile updated' },
  { value: 'USER_STATUS_UPDATED', label: 'User status updated' },
  { value: 'USER_PASSWORD_CHANGED', label: 'Password changed' },
  { value: 'USER_DELETED', label: 'User deleted' },
]
const RESOURCE_OPTIONS = [
  { value: 'all', label: 'All resources' },
  { value: 'User', label: 'User' },
]
const DEFAULT_AUDIT_FROM = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof error.data === 'object' &&
    error.data !== null &&
    'message' in error.data &&
    typeof error.data.message === 'string' &&
    error.data.message.trim()
  ) {
    return error.data.message
  }

  return 'Unable to load audit events. Please try again.'
}

function serializeMetadata(metadata: unknown): string {
  if (metadata === null || metadata === undefined) return 'No metadata recorded.'
  return JSON.stringify(metadata, null, 2) ?? String(metadata)
}

function csvCell(value: unknown): string {
  const rawValue = value === null || value === undefined ? '' : String(value)
  const safeValue = /^[=+\-@]/.test(rawValue) ? `'${rawValue}` : rawValue
  return `"${safeValue.replaceAll('"', '""')}"`
}

function downloadFile(filename: string, mimeType: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function AuditMetadata({ metadata }: { metadata: unknown }) {
  return (
    <details className="max-w-80">
      <summary className="cursor-pointer text-xs font-medium text-primary">View metadata</summary>
      <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-md bg-background p-3 font-mono text-[11px] text-text-secondary">
        {serializeMetadata(metadata)}
      </pre>
    </details>
  )
}

export function AuditLogPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('all')
  const [resourceType, setResourceType] = useState('all')
  const [dateRange, setDateRange] = useState('30')
  const [from, setFrom] = useState<string | undefined>(DEFAULT_AUDIT_FROM)
  const { data, isLoading, isError, error, refetch } = useGetAuditLogsQuery({
    page,
    limit,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(action === 'all' ? {} : { action }),
    ...(resourceType === 'all' ? {} : { resourceType }),
    ...(from ? { from } : {}),
  })

  const logs = data?.data.logs ?? []
  const total = data?.data.pagination.total ?? 0
  const uniqueActors = new Set(logs.map((log) => log.actorUserId ?? 'system')).size
  const actionTypes = new Set(logs.map((log) => log.action)).size

  const columns: AppTableColumn<AuditLogRecord>[] = [
    {
      key: 'createdAt',
      title: 'Timestamp',
      render: (log) => (
        <AppRelativeTime
          date={log.createdAt}
          className="whitespace-nowrap text-xs"
          title={new Date(log.createdAt).toLocaleString()}
        />
      ),
    },
    {
      key: 'actor',
      title: 'Actor',
      render: (log) =>
        log.actor ? (
          <div className="min-w-40">
            <p className="font-medium text-text-primary">{log.actor.name}</p>
            <p className="text-xs text-text-secondary">{log.actor.email}</p>
            <p className="mt-0.5 text-[10px] text-text-secondary">
              {log.actor.role === 'ADMINISTRATOR' ? 'Administrator' : 'Developer'}
            </p>
          </div>
        ) : (
          <span className="text-sm text-text-secondary">System</span>
        ),
      className: 'min-w-48',
    },
    {
      key: 'action',
      title: 'Action',
      render: (log) => (
        <Badge
          variant={log.action === 'USER_DELETED' ? 'danger' : 'info'}
          size="sm"
          className="font-mono"
        >
          {log.action}
        </Badge>
      ),
    },
    {
      key: 'resource',
      title: 'Resource',
      render: (log) => (
        <div className="min-w-36">
          <p className="font-medium text-text-primary">{log.resourceType}</p>
          <p className="break-all font-mono text-[10px] text-text-secondary">
            {log.resourceId ?? 'No resource ID'}
          </p>
        </div>
      ),
    },
    {
      key: 'ipAddress',
      title: 'IP address',
      render: (log) => (
        <span className="whitespace-nowrap font-mono text-xs text-text-secondary">
          {log.ipAddress ?? 'Not recorded'}
        </span>
      ),
    },
    {
      key: 'metadata',
      title: 'Event details',
      render: (log) => <AuditMetadata metadata={log.metadata} />,
      className: 'min-w-52',
    },
  ]

  const exportCsv = () => {
    const header = [
      'Timestamp',
      'Actor',
      'Actor email',
      'Action',
      'Resource type',
      'Resource ID',
      'IP address',
      'Metadata',
    ]
    const rows = logs.map((log) => [
      log.createdAt,
      log.actor?.name ?? 'System',
      log.actor?.email ?? '',
      log.action,
      log.resourceType,
      log.resourceId ?? '',
      log.ipAddress ?? '',
      serializeMetadata(log.metadata),
    ])
    const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
    downloadFile(`audit-log-page-${page}.csv`, 'text/csv;charset=utf-8', csv)
  }

  const exportJson = () => {
    downloadFile(
      `audit-log-page-${page}.json`,
      'application/json;charset=utf-8',
      JSON.stringify({ page, limit, total, logs }, null, 2),
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <PageHeader
        title="System audit log"
        description="Review administrative and account events recorded by the application."
        action={
          <div className="flex flex-wrap gap-2">
            <AppButton
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Download size={15} aria-hidden="true" />}
              disabled={!logs.length}
              onClick={exportCsv}
            >
              Export page CSV
            </AppButton>
            <AppButton
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<FileJson size={15} aria-hidden="true" />}
              disabled={!logs.length}
              onClick={exportJson}
            >
              Export page JSON
            </AppButton>
          </div>
        }
      />

      {isError && (
        <AppAlert variant="danger" onClose={() => void refetch()}>
          {getErrorMessage(error)}
        </AppAlert>
      )}

      <section aria-label="Audit log overview" className="grid gap-4 sm:grid-cols-3">
        <AppStatCard
          title="Matching events"
          value={isLoading ? '—' : total}
          icon={<Activity size={18} aria-hidden="true" />}
          description="Across selected filters"
        />
        <AppStatCard
          title="Actors on this page"
          value={isLoading ? '—' : uniqueActors}
          icon={<UsersRound size={18} aria-hidden="true" />}
          description="Includes system events"
        />
        <AppStatCard
          title="Action types on this page"
          value={isLoading ? '—' : actionTypes}
          icon={<ShieldAlert size={18} aria-hidden="true" />}
          description={`${logs.length} events loaded`}
        />
      </section>

      <AppCard padding="none" className="overflow-hidden">
        <div className="space-y-4 border-b border-border p-5">
          <div>
            <h2 className="text-base font-semibold text-text-primary">Recorded events</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Search matches actor name/email, IP address, action, and resource ID.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <AppInput
              aria-label="Search audit events"
              placeholder="Actor, email, IP, resource ID…"
              value={search}
              maxLength={254}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              startIcon={<Search size={15} aria-hidden="true" />}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by date range"
              options={DATE_RANGE_OPTIONS}
              value={dateRange}
              onChange={(event) => {
                const value = event.target.value
                setDateRange(value)
                setFrom(
                  value === 'all'
                    ? undefined
                    : new Date(Date.now() - Number(value) * 24 * 60 * 60 * 1000).toISOString(),
                )
                setPage(1)
              }}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by action"
              options={ACTION_OPTIONS}
              value={action}
              onChange={(event) => {
                setAction(event.target.value)
                setPage(1)
              }}
              className="h-9 text-xs"
            />
            <AppSelect
              aria-label="Filter by resource"
              options={RESOURCE_OPTIONS}
              value={resourceType}
              onChange={(event) => {
                setResourceType(event.target.value)
                setPage(1)
              }}
              className="h-9 text-xs"
            />
          </div>
        </div>

        <AppTable
          columns={columns}
          data={logs}
          rowKey="id"
          loading={isLoading}
          loadingRowCount={limit}
          emptyMessage="No audit events found"
          emptyDescription="Try a different date range or clear one or more filters."
          emptyIcon={<Activity size={26} aria-hidden="true" />}
          ariaLabel="System audit log"
          dense
          pagination={{
            page: page - 1,
            rowsPerPage: limit,
            total,
            onPageChange: (nextPage) => setPage(nextPage + 1),
            onRowsPerPageChange: (nextLimit) => {
              setLimit(nextLimit)
              setPage(1)
            },
          }}
        />
      </AppCard>
    </div>
  )
}

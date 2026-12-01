import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuditLogPage } from './AuditLogPage'

const { getAuditLogsMock } = vi.hoisted(() => ({
  getAuditLogsMock: vi.fn(),
}))

vi.mock('../../api/adminApi', () => ({
  useGetAuditLogsQuery: getAuditLogsMock,
}))

const auditLog = {
  id: 'log-1',
  actorUserId: 'admin-1',
  action: 'USER_STATUS_UPDATED',
  resourceType: 'User',
  resourceId: 'user-2',
  metadata: { previousStatus: 'ACTIVE', newStatus: 'DISABLED' },
  ipAddress: '127.0.0.1',
  createdAt: '2026-11-30T12:00:00.000Z',
  actor: {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'ADMINISTRATOR' as const,
  },
}

function renderPage() {
  return render(
    <MemoryRouter>
      <AuditLogPage />
    </MemoryRouter>,
  )
}

describe('AuditLogPage', () => {
  beforeEach(() => {
    getAuditLogsMock.mockReset()
    getAuditLogsMock.mockReturnValue({
      data: {
        message: 'Audit logs retrieved successfully',
        data: {
          logs: [auditLog],
          pagination: { page: 1, limit: 10, total: 14, totalPages: 2 },
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })
  })

  it('shows recorded actors, actions, resources, and event metadata', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(screen.getByRole('heading', { name: 'System audit log' })).toBeInTheDocument()
    expect(screen.getByText('admin@example.com')).toBeInTheDocument()
    expect(screen.getByText('USER_STATUS_UPDATED')).toBeInTheDocument()
    expect(screen.getByText('127.0.0.1')).toBeInTheDocument()
    await user.click(screen.getByText('View metadata'))
    expect(screen.getByText(/"newStatus": "DISABLED"/)).toBeInTheDocument()
  })

  it('filters audit actions and requests the next page', async () => {
    renderPage()

    fireEvent.change(screen.getByLabelText('Filter by action'), {
      target: { value: 'USER_CREATED' },
    })

    await waitFor(() => {
      expect(getAuditLogsMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, action: 'USER_CREATED' }),
      )
    })

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))

    await waitFor(() => {
      expect(getAuditLogsMock).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2, action: 'USER_CREATED' }),
      )
    })
  })
})

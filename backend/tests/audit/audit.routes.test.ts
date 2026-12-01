import { beforeEach, describe, expect, it, vi } from 'vitest';
import express from 'express';
import request from 'supertest';

const ids = vi.hoisted(() => ({
  administrator: '00000000-0000-4000-8000-000000000001',
  developer: '00000000-0000-4000-8000-000000000002',
}));

const { listAuditLogsMock, findUserByIdMock } = vi.hoisted(() => ({
  listAuditLogsMock: vi.fn(),
  findUserByIdMock: vi.fn(),
}));

vi.mock('../../src/modules/audit/audit.service.js', () => ({
  listAuditLogs: listAuditLogsMock,
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserById: findUserByIdMock,
}));

import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { generateAccessToken } from '../../src/modules/auth/auth.token.js';
import auditRouter from '../../src/modules/audit/audit.routes.js';

const app = express();
app.use(express.json());
app.use('/audit-logs', auditRouter);
app.use(exceptionHandler);

const administratorToken = generateAccessToken(ids.administrator, 'ADMINISTRATOR');
const developerToken = generateAccessToken(ids.developer, 'DEVELOPER');

describe('GET /audit-logs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findUserByIdMock.mockImplementation(async (id: string) => ({
      id,
      role: id === ids.administrator ? 'ADMINISTRATOR' : 'DEVELOPER',
      status: 'ACTIVE',
      mustChangePassword: false,
      authTokenVersion: 0,
    }));
    listAuditLogsMock.mockResolvedValue({
      logs: [],
      pagination: { page: 2, limit: 5, total: 0, totalPages: 0 },
    });
  });

  it('allows administrators to list paginated and filtered audit events', async () => {
    const response = await request(app)
      .get('/audit-logs?page=2&limit=5&search=alex&action=USER_CREATED')
      .set('Authorization', `Bearer ${administratorToken}`);

    expect(response.status).toBe(200);
    expect(listAuditLogsMock).toHaveBeenCalledWith({
      page: 2,
      limit: 5,
      search: 'alex',
      action: 'USER_CREATED',
    });
  });

  it('rejects non-administrator callers', async () => {
    const response = await request(app)
      .get('/audit-logs')
      .set('Authorization', `Bearer ${developerToken}`);

    expect(response.status).toBe(403);
    expect(listAuditLogsMock).not.toHaveBeenCalled();
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/audit-logs');

    expect(response.status).toBe(401);
    expect(listAuditLogsMock).not.toHaveBeenCalled();
  });

  it('rejects an invalid date range', async () => {
    const response = await request(app)
      .get('/audit-logs?from=2026-12-10T00:00:00.000Z&to=2026-12-01T00:00:00.000Z')
      .set('Authorization', `Bearer ${administratorToken}`);

    expect(response.status).toBe(400);
    expect(listAuditLogsMock).not.toHaveBeenCalled();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

const { registerUserByAdministratorMock, createAuditLogMock } = vi.hoisted(() => ({
  registerUserByAdministratorMock: vi.fn(),
  createAuditLogMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.service.js', () => ({
  registerUserByAdministrator: registerUserByAdministratorMock,
}));

vi.mock('../../src/modules/users/user.repository.js', () => ({
  createAuditLog: createAuditLogMock,
  deleteUserById: vi.fn(),
  findAllUsers: vi.fn(),
  findUserById: vi.fn(),
  findUserByIdWithPassword: vi.fn(),
  updateUserName: vi.fn(),
  updateUserPassword: vi.fn(),
  updateUserStatus: vi.fn(),
}));

import { createUserByAdministrator } from '../../src/modules/users/user.service.js';

describe('createUserByAdministrator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    registerUserByAdministratorMock.mockResolvedValue({
      id: 'new-user-id',
      name: 'New User',
      email: 'new-user@example.com',
      role: 'ADMINISTRATOR',
      status: 'PENDING_VERIFICATION',
      mustChangePassword: true,
    });
  });

  it('creates the selected role and audits the administrator action', async () => {
    const actor = {
      id: 'admin-id',
      role: 'ADMINISTRATOR' as const,
      mustChangePassword: false,
    };
    const input = {
      name: 'New User',
      email: 'new-user@example.com',
      temporaryPassword: 'TemporaryPassword123',
      role: 'ADMINISTRATOR' as const,
    };

    const result = await createUserByAdministrator(actor, input, '127.0.0.1');

    expect(registerUserByAdministratorMock).toHaveBeenCalledWith({
      name: input.name,
      email: input.email,
      password: input.temporaryPassword,
      role: input.role,
    });
    expect(createAuditLogMock).toHaveBeenCalledWith({
      actorUserId: actor.id,
      action: 'USER_CREATED',
      resourceType: 'User',
      resourceId: 'new-user-id',
      metadata: { email: input.email, role: input.role },
      ipAddress: '127.0.0.1',
    });
    expect(result).toMatchObject({
      id: 'new-user-id',
      role: 'ADMINISTRATOR',
      status: 'PENDING_VERIFICATION',
    });
  });
});

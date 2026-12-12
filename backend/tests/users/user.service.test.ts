import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  registerUserByAdministratorMock,
  createAuditLogMock,
  findUserByIdMock,
  deleteUserByIdMock,
} = vi.hoisted(() => ({
  registerUserByAdministratorMock: vi.fn(),
  createAuditLogMock: vi.fn(),
  findUserByIdMock: vi.fn(),
  deleteUserByIdMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.service.js', () => ({
  registerUserByAdministrator: registerUserByAdministratorMock,
}));

vi.mock('../../src/modules/users/user.repository.js', () => ({
  createAuditLog: createAuditLogMock,
  deleteUserById: deleteUserByIdMock,
  findAllUsers: vi.fn(),
  findUserById: findUserByIdMock,
  findUserByIdWithPassword: vi.fn(),
  updateUserName: vi.fn(),
  updateUserPassword: vi.fn(),
  updateUserStatus: vi.fn(),
}));

import { createUserByAdministrator, deleteUser } from '../../src/modules/users/user.service.js';

describe('createUserByAdministrator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    registerUserByAdministratorMock.mockResolvedValue({
      id: 'new-user-id',
      name: 'New User',
      email: 'new-user@example.com',
      role: 'ADMINISTRATOR',
      status: 'ACTIVE',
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
      status: 'ACTIVE',
    });
  });
});

describe('deleteUser', () => {
  const actor = {
    id: 'admin-1',
    role: 'ADMINISTRATOR' as const,
    mustChangePassword: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('prevents an administrator from deleting their own account', async () => {
    await expect(deleteUser(actor, 'admin-1', '127.0.0.1')).rejects.toMatchObject({
      statusCode: 403,
      message: 'You cannot delete your own account',
    });

    expect(deleteUserByIdMock).not.toHaveBeenCalled();
    expect(createAuditLogMock).not.toHaveBeenCalled();
  });

  it('prevents deleting the last administrator account', async () => {
    findUserByIdMock.mockResolvedValue({
      id: 'admin-2',
      email: 'other-admin@example.com',
      role: 'ADMINISTRATOR',
    });
    deleteUserByIdMock.mockResolvedValue('last-administrator');

    await expect(deleteUser(actor, 'admin-2', '127.0.0.1')).rejects.toMatchObject({
      statusCode: 409,
      message: 'Cannot delete the last administrator account',
    });

    expect(createAuditLogMock).not.toHaveBeenCalled();
  });
});

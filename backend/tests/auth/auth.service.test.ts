import { beforeEach, describe, expect, it, vi } from 'vitest';
import argon2 from 'argon2';
import { Prisma } from '../../src/generated/prisma/client.js';
import { AppError } from '../../src/common/errors/app-error.js';

const { findUserByEmailMock, createUserMock } = vi.hoisted(() => ({
  findUserByEmailMock: vi.fn(),
  createUserMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserByEmail: findUserByEmailMock,
  createUser: createUserMock,
}));

import { registerUser } from '../../src/modules/auth/auth.service.js';

const registrationInput = {
  name: 'Mulu',
  email: 'developer@example.com',
  password: 'StrongPassword123',
};

const mockUser = {
  id: 'user-123',
  name: 'Mulu',
  email: 'developer@example.com',
  role: 'DEVELOPER',
  status: 'PENDING_VERIFICATION',
  createdAt: new Date(),
};

describe('Auth Service - registerUser', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    findUserByEmailMock.mockResolvedValue(null);
    createUserMock.mockResolvedValue(mockUser);
  });

  it('should register a user successfully', async () => {
    const result = await registerUser(registrationInput);

    expect(result).toEqual(mockUser);
    expect(findUserByEmailMock).toHaveBeenCalledWith('developer@example.com');
    expect(createUserMock).toHaveBeenCalledOnce();
  });

  it('should normalize the email and name', async () => {
    await registerUser({
      ...registrationInput,
      name: '  Mulu  ',
      email: '  DEVELOPER@EXAMPLE.COM  ',
    });

    expect(findUserByEmailMock).toHaveBeenCalledWith('developer@example.com');

    expect(createUserMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Mulu',
        email: 'developer@example.com',
      }),
    );
  });

  it('should hash the password before creating the user', async () => {
    await registerUser(registrationInput);

    const createUserArgument = createUserMock.mock.calls[0][0];
    const passwordHash = createUserArgument.passwordHash;

    expect(passwordHash).not.toBe(registrationInput.password);

    expect(await argon2.verify(passwordHash, registrationInput.password)).toBe(true);
  });

  it('should reject an already registered email', async () => {
    findUserByEmailMock.mockResolvedValue(mockUser);

    await expect(registerUser(registrationInput)).rejects.toMatchObject({
      message: 'Email is already registered',
      statusCode: 409,
    });

    expect(createUserMock).not.toHaveBeenCalled();
  });

  it('should handle a Prisma unique constraint error', async () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: 'test',
      meta: { target: ['email'] },
    });

    createUserMock.mockRejectedValue(prismaError);

    await expect(registerUser(registrationInput)).rejects.toMatchObject({
      message: 'Email is already registered',
      statusCode: 409,
    });
  });

  it('should propagate unexpected database errors', async () => {
    const databaseError = new Error('Database connection failed');

    createUserMock.mockRejectedValue(databaseError);

    await expect(registerUser(registrationInput)).rejects.toBe(databaseError);
  });
});

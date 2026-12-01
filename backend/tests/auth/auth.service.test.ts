import { beforeEach, describe, expect, it, vi } from 'vitest';
import argon2 from 'argon2';
import { Prisma } from '../../src/generated/prisma/client.js';
import { generateAccessToken, generateRefreshToken } from '../../src/modules/auth/auth.token.js';
const { findUserByEmailMock, createUserMock, createRefreshTokenMock } = vi.hoisted(() => ({
  findUserByEmailMock: vi.fn(),
  createUserMock: vi.fn(),
  createRefreshTokenMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserByEmail: findUserByEmailMock,
  createUser: createUserMock,
  createRefreshToken: createRefreshTokenMock,
}));

import {
  loginUser,
  registerUser,
  registerUserByAdministrator,
} from '../../src/modules/auth/auth.service.js';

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

    expect(result).toEqual({
      ...mockUser,
      message: 'Registration successful. Please check your email to verify your account.',
    });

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

  it('creates administrator-invited users with the selected role and forced password change', async () => {
    await registerUserByAdministrator({
      ...registrationInput,
      role: 'ADMINISTRATOR',
    });

    expect(createUserMock).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'ADMINISTRATOR',
        mustChangePassword: true,
      }),
    );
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
describe('loginUser', async () => {
  const activeUser = {
    ...mockUser,
    status: 'ACTIVE',
    mustChangePassword: true,
    passwordHash: await argon2.hash('StrongPassword123'),
  };

  it('should login successfully with valid credentials', async () => {
    findUserByEmailMock.mockResolvedValue(activeUser);

    const result = await loginUser({
      email: 'developer@example.com',
      password: 'StrongPassword123',
    });

    expect(result.user.id).toBe(activeUser.id);
    expect(result.user.mustChangePassword).toBe(true);
    expect(result.tokens.accessToken).toBeDefined();
    expect(result.tokens.refreshToken).toBeDefined();
  });

  it('should reject an unknown email', async () => {
    findUserByEmailMock.mockResolvedValue(null);

    await expect(
      loginUser({
        email: 'unknown@example.com',
        password: 'StrongPassword123',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  it('should reject an incorrect password', async () => {
    findUserByEmailMock.mockResolvedValue(activeUser);

    await expect(
      loginUser({
        email: 'developer@example.com',
        password: 'WrongPassword123',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  it('should reject a pending account', async () => {
    findUserByEmailMock.mockResolvedValue({
      ...activeUser,
      status: 'PENDING_VERIFICATION',
    });

    await expect(
      loginUser({
        email: 'developer@example.com',
        password: 'StrongPassword123',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });

  it('should reject a disabled account', async () => {
    findUserByEmailMock.mockResolvedValue({
      ...activeUser,
      status: 'DISABLED',
    });

    await expect(
      loginUser({
        email: 'developer@example.com',
        password: 'StrongPassword123',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password',
    });
  });
});

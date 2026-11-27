import { beforeEach, describe, expect, it, vi } from 'vitest';
const { findUserByVerificationTokenMock, verifyUserEmailMock } = vi.hoisted(() => ({
  findUserByVerificationTokenMock: vi.fn(),
  verifyUserEmailMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/modules/auth/auth.repository.js')>();

  return {
    ...actual,
    findUserByVerificationToken: findUserByVerificationTokenMock,
    verifyUserEmail: verifyUserEmailMock,
  };
});

import { verifyEmail } from '../../src/modules/auth/auth.service.js';
import { hashVerificationToken } from '../../src/modules/auth/auth.verification-token.js';
import { AppError } from '../../src/common/errors/app-error.js';
import {
  findUserByVerificationToken,
  verifyUserEmail,
} from '../../src/modules/auth/auth.repository.js';

describe('Email Verification Service', () => {
  const token = 'a'.repeat(64);
  const tokenHash = hashVerificationToken(token);

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    status: 'PENDING_VERIFICATION',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should successfully verify a valid email token', async () => {
    findUserByVerificationTokenMock.mockResolvedValue(mockUser);
    verifyUserEmailMock.mockResolvedValue({ count: 1 });

    const result = await verifyEmail(token);

    expect(result).toEqual({
      message: 'Email verified successfully',
    });

    expect(findUserByVerificationToken).toHaveBeenCalledWith(tokenHash);

    expect(verifyUserEmail).toHaveBeenCalledWith(mockUser.id, tokenHash);
  });

  it('should throw an error when the verification token does not exist', async () => {
    findUserByVerificationTokenMock.mockResolvedValue(null);

    await expect(verifyEmail(token)).rejects.toThrow('Invalid or expired verification token');

    expect(verifyUserEmail).not.toHaveBeenCalled();
  });

  it('should throw an error when the token expires before account activation', async () => {
    findUserByVerificationTokenMock.mockResolvedValue(mockUser);

    // The atomic database update finds no valid token.
    verifyUserEmailMock.mockResolvedValue({ count: 0 });

    await expect(verifyEmail(token)).rejects.toThrow('Invalid or expired verification token');
  });

  it('should reject an already-used verification token', async () => {
    findUserByVerificationTokenMock.mockResolvedValue(null);

    await expect(verifyEmail(token)).rejects.toThrow(AppError);

    expect(verifyUserEmail).not.toHaveBeenCalled();
  });

  it('should hash the submitted token before searching the database', async () => {
    findUserByVerificationTokenMock.mockResolvedValue(mockUser);
    verifyUserEmailMock.mockResolvedValue({ count: 1 });

    await verifyEmail(token);

    expect(findUserByVerificationToken).toHaveBeenCalledWith(hashVerificationToken(token));
  });

  it('should propagate unexpected repository errors', async () => {
    const databaseError = new Error('Database connection failed');

    findUserByVerificationTokenMock.mockRejectedValue(databaseError);

    await expect(verifyEmail(token)).rejects.toThrow(databaseError);
  });
});

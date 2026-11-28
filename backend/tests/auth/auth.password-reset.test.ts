import { beforeEach, describe, expect, it, vi } from 'vitest';
import argon2 from 'argon2';

const {
  findUserByEmailMock,
  updatePasswordResetTokenMock,
  findUserByPasswordResetTokenMock,
  consumePasswordResetTokenMock,
  sendEmailMock,
  logEmailErrorMock,
} = vi.hoisted(() => ({
  findUserByEmailMock: vi.fn(),
  updatePasswordResetTokenMock: vi.fn(),
  findUserByPasswordResetTokenMock: vi.fn(),
  consumePasswordResetTokenMock: vi.fn(),
  sendEmailMock: vi.fn(),
  logEmailErrorMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserByEmail: findUserByEmailMock,
  updatePasswordResetToken: updatePasswordResetTokenMock,
  findUserByPasswordResetToken: findUserByPasswordResetTokenMock,
  consumePasswordResetToken: consumePasswordResetTokenMock,
}));

vi.mock('../../src/infrastructure/email/email.js', () => ({
  emailService: {
    sendEmail: sendEmailMock,
  },
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: {
    error: logEmailErrorMock,
  },
}));

import { requestPasswordReset, resetUserPassword } from '../../src/modules/auth/auth.service.js';
import { hashPasswordResetToken } from '../../src/modules/auth/auth.password-reset-token.js';

describe('Password Reset Service', () => {
  const activeUser = {
    id: 'user-123',
    email: 'test@example.com',
    status: 'ACTIVE',
  };
  const genericResponse = {
    message: 'If an eligible account exists, a password reset email will be sent.',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    findUserByEmailMock.mockResolvedValue(activeUser);
    updatePasswordResetTokenMock.mockResolvedValue({ count: 1 });
    findUserByPasswordResetTokenMock.mockResolvedValue(activeUser);
    consumePasswordResetTokenMock.mockResolvedValue({ count: 1 });
    sendEmailMock.mockResolvedValue(undefined);
  });

  it('sends a reset link while storing only the token hash', async () => {
    const result = await requestPasswordReset({ email: ' TEST@example.com ' });

    expect(result).toEqual(genericResponse);
    expect(findUserByEmailMock).toHaveBeenCalledWith('test@example.com');
    expect(updatePasswordResetTokenMock).toHaveBeenCalledOnce();

    const [userId, tokenHash, expiresAt] = updatePasswordResetTokenMock.mock.calls[0];
    expect(userId).toBe(activeUser.id);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());

    const email = sendEmailMock.mock.calls[0][0];
    expect(email.to).toBe(activeUser.email);
    expect(email.subject).toBe('Reset your password');
    const resetUrl = new URL(email.text.match(/https?:\/\/\S+/)?.[0] ?? '');
    const rawToken = resetUrl.searchParams.get('token');

    expect(resetUrl.pathname).toBe('/reset-password');
    expect(rawToken).toMatch(/^[a-f0-9]{64}$/);
    expect(tokenHash).toBe(hashPasswordResetToken(rawToken!));
    expect(tokenHash).not.toBe(rawToken);
  });

  it('returns a generic response and does not send email for an unknown account', async () => {
    findUserByEmailMock.mockResolvedValue(null);

    await expect(requestPasswordReset({ email: 'missing@example.com' })).resolves.toEqual(
      genericResponse,
    );

    expect(updatePasswordResetTokenMock).toHaveBeenCalledOnce();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('does not send email for an inactive account', async () => {
    findUserByEmailMock.mockResolvedValue({ ...activeUser, status: 'DISABLED' });

    await expect(requestPasswordReset({ email: activeUser.email })).resolves.toEqual(
      genericResponse,
    );

    expect(updatePasswordResetTokenMock).toHaveBeenCalledOnce();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('keeps the generic response and logs email delivery failures', async () => {
    sendEmailMock.mockRejectedValue(new Error('SMTP connection failed'));

    await expect(requestPasswordReset({ email: activeUser.email })).resolves.toEqual(
      genericResponse,
    );

    await vi.waitFor(() => {
      expect(logEmailErrorMock).toHaveBeenCalledWith(
        'Failed to send password reset email',
        expect.objectContaining({ userId: activeUser.id }),
      );
    });
  });

  it('hashes the replacement password and consumes the matching token', async () => {
    const token = 'a'.repeat(64);
    const password = 'NewStrongPassword123';

    await expect(resetUserPassword({ token, password })).resolves.toEqual({
      message: 'Password has been reset successfully',
    });

    expect(findUserByPasswordResetTokenMock).toHaveBeenCalledWith(hashPasswordResetToken(token));
    const [userId, tokenHash, passwordHash] = consumePasswordResetTokenMock.mock.calls[0];
    expect(userId).toBe(activeUser.id);
    expect(tokenHash).toBe(hashPasswordResetToken(token));
    expect(passwordHash).not.toBe(password);
    expect(await argon2.verify(passwordHash, password)).toBe(true);
  });

  it('rejects unknown and expired reset tokens', async () => {
    const input = { token: 'b'.repeat(64), password: 'NewStrongPassword123' };
    findUserByPasswordResetTokenMock.mockResolvedValue(null);

    await expect(resetUserPassword(input)).rejects.toMatchObject({
      message: 'Invalid or expired password reset token',
      statusCode: 400,
    });
    expect(consumePasswordResetTokenMock).not.toHaveBeenCalled();

    findUserByPasswordResetTokenMock.mockResolvedValue(activeUser);
    consumePasswordResetTokenMock.mockResolvedValue({ count: 0 });

    await expect(resetUserPassword(input)).rejects.toMatchObject({
      message: 'Invalid or expired password reset token',
      statusCode: 400,
    });
  });
});

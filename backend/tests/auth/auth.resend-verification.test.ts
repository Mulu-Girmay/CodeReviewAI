import { beforeEach, describe, expect, it, vi } from 'vitest';

const { findUserByEmailMock, updateVerificationTokenMock, sendEmailMock } = vi.hoisted(() => ({
  findUserByEmailMock: vi.fn(),
  updateVerificationTokenMock: vi.fn(),
  sendEmailMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserByEmail: findUserByEmailMock,
  updateVerificationToken: updateVerificationTokenMock,
}));

vi.mock('../../src/infrastructure/email/email.js', () => ({
  emailService: {
    sendEmail: sendEmailMock,
  },
}));

import { resendVerificationEmail } from '../../src/modules/auth/auth.service.js';

describe('Resend Verification Email Service', () => {
  const pendingUser = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    status: 'PENDING_VERIFICATION',
  };

  const genericResponse = {
    message: 'If an eligible account exists, a verification email will be sent.',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    findUserByEmailMock.mockResolvedValue(pendingUser);
    updateVerificationTokenMock.mockResolvedValue({ count: 1 });
    sendEmailMock.mockResolvedValue(undefined);
  });

  it('should generate a new token, update the database, and send verification email', async () => {
    const result = await resendVerificationEmail('test@example.com');

    expect(result).toEqual(genericResponse);

    expect(findUserByEmailMock).toHaveBeenCalledWith('test@example.com');

    expect(updateVerificationTokenMock).toHaveBeenCalledTimes(1);

    const [userId, tokenHash, expiresAt] = updateVerificationTokenMock.mock.calls[0];

    expect(userId).toBe(pendingUser.id);
    expect(tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(expiresAt).toBeInstanceOf(Date);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());

    expect(sendEmailMock).toHaveBeenCalledTimes(1);

    const emailMessage = sendEmailMock.mock.calls[0][0];

    expect(emailMessage.to).toBe(pendingUser.email);
    expect(emailMessage.subject).toBe('Verify your email address');

    const verificationUrl = new URL(emailMessage.text.match(/https?:\/\/\S+/)?.[0] ?? '');

    const rawToken = verificationUrl.searchParams.get('token');

    expect(rawToken).toMatch(/^[a-f0-9]{64}$/);

    // The raw token must never be stored in the database.
    expect(tokenHash).not.toBe(rawToken);
  });

  it('should return a generic response when the user does not exist', async () => {
    findUserByEmailMock.mockResolvedValue(null);

    const result = await resendVerificationEmail('unknown@example.com');

    expect(result).toEqual(genericResponse);
    expect(updateVerificationTokenMock).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('should not send email when the account is already active', async () => {
    findUserByEmailMock.mockResolvedValue({
      ...pendingUser,
      status: 'ACTIVE',
    });

    const result = await resendVerificationEmail('test@example.com');

    expect(result).toEqual(genericResponse);
    expect(updateVerificationTokenMock).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('should not send email when the account is disabled', async () => {
    findUserByEmailMock.mockResolvedValue({
      ...pendingUser,
      status: 'DISABLED',
    });

    const result = await resendVerificationEmail('test@example.com');

    expect(result).toEqual(genericResponse);
    expect(updateVerificationTokenMock).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('should not send email when the database update affects zero users', async () => {
    updateVerificationTokenMock.mockResolvedValue({ count: 0 });

    const result = await resendVerificationEmail('test@example.com');

    expect(result).toEqual(genericResponse);
    expect(updateVerificationTokenMock).toHaveBeenCalledTimes(1);
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it('should propagate email service errors', async () => {
    sendEmailMock.mockRejectedValue(new Error('SMTP connection failed'));

    await expect(resendVerificationEmail('test@example.com')).rejects.toThrow(
      'SMTP connection failed',
    );

    expect(updateVerificationTokenMock).toHaveBeenCalledTimes(1);
    expect(sendEmailMock).toHaveBeenCalledTimes(1);
  });

  it('should propagate database lookup errors', async () => {
    findUserByEmailMock.mockRejectedValue(new Error('Database connection failed'));

    await expect(resendVerificationEmail('test@example.com')).rejects.toThrow(
      'Database connection failed',
    );

    expect(updateVerificationTokenMock).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });
});

import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';

import request from 'supertest';
import argon2 from 'argon2';

const { sendEmailMock } = vi.hoisted(() => ({
  sendEmailMock: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../src/infrastructure/email/email.js', () => ({
  emailService: {
    sendEmail: sendEmailMock,
  },
}));

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import { hashPasswordResetToken } from '../../src/modules/auth/auth.password-reset-token.js';

const testEmail = 'forgot-password-test@example.com';
const testPassword = 'StrongPassword123!';

const genericResponse = 'If an eligible account exists, a password reset email will be sent.';

describe('POST /api/auth/forgot-password (Integration)', () => {
  let userId: string;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    sendEmailMock.mockClear();
    sendEmailMock.mockResolvedValue(undefined);

    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    const passwordHash = await argon2.hash(testPassword);

    const user = await prisma.user.create({
      data: {
        name: 'Forgot Password Test',
        email: testEmail,
        passwordHash,
        role: 'DEVELOPER',
        status: 'ACTIVE',
      },
    });

    userId = user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    await prisma.$disconnect();
  });

  // 1. Existing active user
  it('should send a password reset email to an active user', async () => {
    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(sendEmailMock).toHaveBeenCalledTimes(1);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.passwordResetTokenHash).not.toBeNull();
    expect(user?.passwordResetExpiresAt).not.toBeNull();
  });

  // 2. Unknown email
  it('should return a generic response for an unknown email', async () => {
    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'unknown@example.com' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  // 3. Pending verification account
  it('should not send a reset email to an unverified user', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: { status: 'PENDING_VERIFICATION' },
    });

    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  // 4. Disabled account
  it('should not send a reset email to a disabled user', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: { status: 'DISABLED' },
    });

    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  // 5. Missing email
  it('should return 400 when email is missing', async () => {
    const response = await request(app).post('/api/auth/forgot-password').send({});

    expect(response.status).toBe(400);
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  // 6. Invalid email
  it('should return 400 when email format is invalid', async () => {
    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'invalid-email' });

    expect(response.status).toBe(400);
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  // 7. Verify reset token is hashed in the database
  it('should store only the hashed reset token in the database', async () => {
    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(sendEmailMock).toHaveBeenCalledTimes(1);

    const emailMessage = sendEmailMock.mock.calls[0][0];

    const tokenMatch = emailMessage.text.match(/token=([a-f0-9]{64})/);

    expect(tokenMatch).not.toBeNull();

    const rawToken = tokenMatch![1];
    const expectedHash = hashPasswordResetToken(rawToken);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.passwordResetTokenHash).toBe(expectedHash);
    expect(user?.passwordResetTokenHash).not.toBe(rawToken);

    expect(user?.passwordResetExpiresAt).not.toBeNull();
    expect(user!.passwordResetExpiresAt!.getTime()).toBeGreaterThan(Date.now());
  });
});

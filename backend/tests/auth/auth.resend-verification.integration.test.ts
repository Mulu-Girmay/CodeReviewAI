import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';

import request from 'supertest';

vi.mock('../../src/infrastructure/email/email.js', () => ({
  emailService: {
    sendEmail: vi.fn().mockResolvedValue(undefined),
  },
}));

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import { emailService } from '../../src/infrastructure/email/email.js';

import {
  generateVerificationToken,
  hashVerificationToken,
  getVerificationTokenExpiry,
} from '../../src/modules/auth/auth.verification-token.js';

const testEmail = 'resend-test@example.com';

const genericResponse = 'If an eligible account exists, a verification email will be sent.';

describe('POST /api/auth/resend-verification (Integration)', () => {
  let userId: string;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    vi.clearAllMocks();

    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    const user = await prisma.user.create({
      data: {
        name: 'Resend Test User',
        email: testEmail,
        passwordHash: 'test-password-hash',
        role: 'DEVELOPER',
        status: 'PENDING_VERIFICATION',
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

  // 1. Resend verification for a pending user
  it('should resend verification email to a pending user', async () => {
    const response = await request(app)
      .post('/api/auth/resend-verification')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(emailService.sendEmail).toHaveBeenCalledTimes(1);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.emailVerificationTokenHash).not.toBeNull();
    expect(user?.emailVerificationExpiresAt).not.toBeNull();
  });

  // 2. Unknown email
  it('should return a generic response for an unknown email', async () => {
    const response = await request(app)
      .post('/api/auth/resend-verification')
      .send({ email: 'unknown@example.com' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });

  // 3. Active account
  it('should not send verification email to an active user', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      },
    });

    const response = await request(app)
      .post('/api/auth/resend-verification')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });

  // 4. Disabled account
  it('should not send verification email to a disabled user', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: { status: 'DISABLED' },
    });

    const response = await request(app)
      .post('/api/auth/resend-verification')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(genericResponse);

    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });

  // 5. Old verification token is invalidated
  it('should invalidate the previous token when resending verification', async () => {
    const oldToken = generateVerificationToken();
    const oldTokenHash = hashVerificationToken(oldToken);

    await prisma.user.update({
      where: { id: userId },
      data: {
        emailVerificationTokenHash: oldTokenHash,
        emailVerificationExpiresAt: getVerificationTokenExpiry(),
      },
    });

    const response = await request(app)
      .post('/api/auth/resend-verification')
      .send({ email: testEmail });

    expect(response.status).toBe(200);
    expect(emailService.sendEmail).toHaveBeenCalledTimes(1);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.emailVerificationTokenHash).not.toBe(oldTokenHash);

    // Extract the newly generated token from the email.
    const emailMessage = vi.mocked(emailService.sendEmail).mock.calls[0][0];

    const tokenMatch = emailMessage.text.match(/token=([a-f0-9]{64})/);

    expect(tokenMatch).not.toBeNull();

    const newToken = tokenMatch![1];

    expect(hashVerificationToken(newToken)).toBe(user?.emailVerificationTokenHash);

    // The old token must no longer work.
    const oldTokenResponse = await request(app)
      .post('/api/auth/verify-email')
      .send({ token: oldToken });

    expect(oldTokenResponse.status).toBe(400);
  });

  // 6. Missing email
  it('should return 400 when email is missing', async () => {
    const response = await request(app).post('/api/auth/resend-verification').send({});

    expect(response.status).toBe(400);

    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });

  // 7. Invalid email
  it('should return 400 when email format is invalid', async () => {
    const response = await request(app).post('/api/auth/resend-verification').send({
      email: 'invalid-email',
    });

    expect(response.status).toBe(400);

    expect(emailService.sendEmail).not.toHaveBeenCalled();
  });
});

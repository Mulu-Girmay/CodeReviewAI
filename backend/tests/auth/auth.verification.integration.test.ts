import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';

import request from 'supertest';

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';

import {
  generateVerificationToken,
  hashVerificationToken,
  getVerificationTokenExpiry,
} from '../../src/modules/auth/auth.verification-token.js';

const testEmail = 'verification-test@example.com';

describe('POST /api/auth/verify-email (Integration)', () => {
  let userId: string;
  let verificationToken: string;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    // Remove previous test user.
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    // Generate a real verification token.
    verificationToken = generateVerificationToken();

    const tokenHash = hashVerificationToken(verificationToken);

    // Create a pending user with a valid verification token.
    const user = await prisma.user.create({
      data: {
        name: 'Verification Test User',
        email: testEmail,
        passwordHash: 'test-password-hash',
        role: 'DEVELOPER',
        status: 'PENDING_VERIFICATION',
        emailVerificationTokenHash: tokenHash,
        emailVerificationExpiresAt: getVerificationTokenExpiry(),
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

  // 1. Successful email verification
  it('should verify email successfully with a valid token', async () => {
    const response = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(response.status).toBe(200);

    expect(response.body.message).toBe('Email verified successfully');

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user).not.toBeNull();
    expect(user?.status).toBe('ACTIVE');
    expect(user?.emailVerifiedAt).not.toBeNull();

    expect(user?.emailVerificationTokenHash).toBeNull();
    expect(user?.emailVerificationExpiresAt).toBeNull();
  });

  // 2. Invalid token
  it('should reject an invalid verification token', async () => {
    const response = await request(app).post('/api/auth/verify-email').send({
      token: 'invalid-verification-token',
    });

    expect(response.status).toBe(400);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.status).toBe('PENDING_VERIFICATION');
  });

  // 3. Expired token
  it('should reject an expired verification token', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: {
        emailVerificationExpiresAt: new Date(Date.now() - 60_000),
      },
    });

    const response = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(response.status).toBe(400);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.status).toBe('PENDING_VERIFICATION');
  });

  // 4. Reuse an already-used token
  it('should reject a previously used verification token', async () => {
    const firstResponse = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(secondResponse.status).toBe(400);
  });

  // 5. Missing token
  it('should return 400 when verification token is missing', async () => {
    const response = await request(app).post('/api/auth/verify-email').send({});

    expect(response.status).toBe(400);
  });

  // 6. Already verified account
  it('should reject verification when account is already active', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      },
    });

    const response = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(response.status).toBe(400);
  });

  // 7. Disabled account
  it('should not activate a disabled account', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: {
        status: 'DISABLED',
      },
    });

    const response = await request(app).post('/api/auth/verify-email').send({
      token: verificationToken,
    });

    expect(response.status).toBe(400);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.status).toBe('DISABLED');
  });
});

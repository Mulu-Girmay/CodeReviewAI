import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { randomUUID } from 'node:crypto';
import express from 'express';
import request from 'supertest';
import argon2 from 'argon2';

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';

import {
  generatePasswordResetToken,
  hashPasswordResetToken,
  getPasswordResetTokenExpiry,
} from '../../src/modules/auth/auth.password-reset-token.js';

import { generateAccessToken, generateRefreshToken } from '../../src/modules/auth/auth.token.js';

import { hashRefreshToken } from '../../src/modules/auth/auth.crypto.js';
import { authenticate } from '../../src/middleware/authenticate.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';

const testEmail = `reset-password-test-${randomUUID()}@example.com`;

const oldPassword = 'OldPassword123!';
const newPassword = 'NewPassword123!';
const accessTokenApp = express();

accessTokenApp.get('/protected', authenticate, (_req, res) => {
  res.sendStatus(204);
});
accessTokenApp.use(exceptionHandler);

describe('POST /api/auth/reset-password (Integration)', () => {
  let userId: string;
  let resetToken: string;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    const passwordHash = await argon2.hash(oldPassword);

    const user = await prisma.user.create({
      data: {
        name: 'Reset Password Test',
        email: testEmail,
        passwordHash,
        role: 'DEVELOPER',
        status: 'ACTIVE',
      },
    });

    userId = user.id;

    resetToken = generatePasswordResetToken();

    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetTokenHash: hashPasswordResetToken(resetToken),
        passwordResetExpiresAt: getPasswordResetTokenExpiry(),
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    await prisma.$disconnect();
  });

  // 1. Successful password reset
  it('should reset password with a valid token', async () => {
    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Password has been reset successfully');

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.passwordResetTokenHash).toBeNull();
    expect(user?.passwordResetExpiresAt).toBeNull();
    expect(user?.authTokenVersion).toBe(1);

    expect(await argon2.verify(user!.passwordHash, newPassword)).toBe(true);
  });

  // 2. Invalid token
  it('should reject an invalid reset token', async () => {
    const response = await request(app).post('/api/auth/reset-password').send({
      token: 'invalid-token',
      password: newPassword,
    });

    expect(response.status).toBe(400);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(await argon2.verify(user!.passwordHash, oldPassword)).toBe(true);
  });

  // 3. Expired token
  it('should reject an expired reset token', async () => {
    await prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetExpiresAt: new Date(Date.now() - 60_000),
      },
    });

    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });

    expect(response.status).toBe(400);
  });

  // 4. Token reuse
  it('should reject a reset token that has already been used', async () => {
    await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });

    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: 'AnotherPassword123!',
    });

    expect(response.status).toBe(400);
  });

  it('should reject an access token issued before the password reset', async () => {
    const accessToken = generateAccessToken(userId, 'DEVELOPER');
    const beforeReset = await request(accessTokenApp)
      .get('/protected')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(beforeReset.status).toBe(204);

    const resetResponse = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });
    expect(resetResponse.status).toBe(200);

    const afterReset = await request(accessTokenApp)
      .get('/protected')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(afterReset.status).toBe(401);
  });

  // 5. Weak password
  it('should reject a weak new password', async () => {
    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: '123',
    });

    expect(response.status).toBe(400);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(await argon2.verify(user!.passwordHash, oldPassword)).toBe(true);
  });

  // 6. Missing token
  it('should reject a request without a token', async () => {
    const response = await request(app).post('/api/auth/reset-password').send({
      password: newPassword,
    });

    expect(response.status).toBe(400);
  });

  // 7. Verify new password is hashed
  it('should store a hash instead of the raw new password', async () => {
    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });

    expect(response.status).toBe(200);

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    expect(user?.passwordHash).not.toBe(newPassword);
    expect(await argon2.verify(user!.passwordHash, newPassword)).toBe(true);
  });

  // 8. Revoke all existing refresh tokens
  it('should revoke all active refresh tokens after password reset', async () => {
    const refreshToken1 = generateRefreshToken(userId);
    const refreshToken2 = generateRefreshToken(userId);

    const tokenHash1 = hashRefreshToken(refreshToken1);
    const tokenHash2 = hashRefreshToken(refreshToken2);

    await prisma.refreshToken.createMany({
      data: [
        {
          userId,
          tokenHash: tokenHash1,
          familyId: randomUUID(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
        {
          userId,
          tokenHash: tokenHash2,
          familyId: randomUUID(),
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    // Reset password
    const response = await request(app).post('/api/auth/reset-password').send({
      token: resetToken,
      password: newPassword,
    });

    expect(response.status).toBe(200);

    // Verify both tokens were revoked in the database
    const storedTokens = await prisma.refreshToken.findMany({
      where: { userId },
    });

    expect(storedTokens).toHaveLength(2);

    expect(storedTokens.every((token) => token.revokedAt !== null)).toBe(true);

    // Verify an old refresh token can no longer be used
    const refreshResponse = await request(app).post('/api/auth/refresh').send({
      refreshToken: refreshToken1,
    });

    expect(refreshResponse.status).toBe(401);
  });
});

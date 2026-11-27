import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import { generateRefreshToken, verifyRefreshToken } from '../../src/modules/auth/auth.token.js';
import { hashRefreshToken } from '../../src/modules/auth/auth.crypto.js';

const testEmail = 'refresh-test@example.com';
const testPassword = 'StrongPassword123!';

describe('POST /api/auth/refresh (Integration)', () => {
  let userId: string;

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    const passwordHash = await argon2.hash(testPassword);

    const user = await prisma.user.create({
      data: {
        name: 'Refresh Test User',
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

  const loginAndGetRefreshToken = async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(response.status).toBe(200);

    return response.body.data.tokens.refreshToken as string;
  };

  // 1. Successful refresh
  it('should refresh tokens successfully', async () => {
    const oldRefreshToken = await loginAndGetRefreshToken();

    const response = await request(app).post('/api/auth/refresh').send({
      refreshToken: oldRefreshToken,
    });

    expect(response.status).toBe(200);

    expect(response.body.message).toBe('Tokens refreshed successfully');

    expect(response.body.data.accessToken).toBeDefined();
    expect(response.body.data.refreshToken).toBeDefined();

    const newRefreshToken = response.body.data.refreshToken;

    expect(newRefreshToken).not.toBe(oldRefreshToken);

    const storedTokens = await prisma.refreshToken.findMany({
      where: { userId },
    });

    expect(storedTokens).toHaveLength(2);

    expect(storedTokens.filter((token) => token.revokedAt !== null)).toHaveLength(1);

    expect(storedTokens.filter((token) => token.revokedAt === null)).toHaveLength(1);
  });

  // 2. Reuse old refresh token
  it('should reject reuse of an old refresh token', async () => {
    const oldRefreshToken = await loginAndGetRefreshToken();

    const firstResponse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: oldRefreshToken });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: oldRefreshToken });

    expect(secondResponse.status).toBe(401);
  });

  // 3. Invalid refresh token
  it('should reject an invalid refresh token', async () => {
    const response = await request(app).post('/api/auth/refresh').send({
      refreshToken: 'invalid-refresh-token',
    });

    expect(response.status).toBe(401);
  });

  // 4. Expired refresh token
  it('should reject an expired refresh token', async () => {
    const expiredToken = generateRefreshToken(userId);

    const tokenHash = hashRefreshToken(expiredToken);

    const verifiedToken = verifyRefreshToken(expiredToken);

    await prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        familyId: crypto.randomUUID(),
        expiresAt: new Date(Date.now() - 60_000),
      },
    });

    const response = await request(app).post('/api/auth/refresh').send({
      refreshToken: expiredToken,
    });

    expect(response.status).toBe(401);
  });

  // 5. Revoked refresh token
  it('should reject a revoked refresh token', async () => {
    const refreshToken = await loginAndGetRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);

    await prisma.refreshToken.updateMany({
      where: { tokenHash },
      data: { revokedAt: new Date() },
    });

    const response = await request(app).post('/api/auth/refresh').send({
      refreshToken,
    });

    expect(response.status).toBe(401);
  });

  // 6. Disabled user
  it('should reject refresh token belonging to a disabled user', async () => {
    const refreshToken = await loginAndGetRefreshToken();

    await prisma.user.update({
      where: { id: userId },
      data: { status: 'DISABLED' },
    });

    const response = await request(app).post('/api/auth/refresh').send({
      refreshToken,
    });

    expect(response.status).toBe(401);
  });

  // 7. Missing refresh token
  it('should return 400 when refresh token is missing', async () => {
    const response = await request(app).post('/api/auth/refresh').send({});

    expect(response.status).toBe(400);
  });
});

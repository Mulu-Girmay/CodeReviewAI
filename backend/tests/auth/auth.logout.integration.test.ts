import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';

const testEmail = 'logout-test@example.com';
const testPassword = 'StrongPassword123!';

describe('POST /api/auth/logout (Integration)', () => {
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
        name: 'Logout Test User',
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

  const loginAndGetRefreshToken = async (): Promise<string> => {
    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(response.status).toBe(200);

    return response.body.data.tokens.refreshToken;
  };

  // 1. Successful logout
  it('should log out successfully', async () => {
    const refreshToken = await loginAndGetRefreshToken();

    const response = await request(app).post('/api/auth/logout').send({ refreshToken });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged out successfully');
  });

  // 2. Revoke the entire refresh-token family
  it('should revoke all tokens belonging to the refresh-token family', async () => {
    const refreshToken = await loginAndGetRefreshToken();

    // Rotate the token to create another token in the same family.
    const refreshResponse = await request(app).post('/api/auth/refresh').send({ refreshToken });

    expect(refreshResponse.status).toBe(200);

    const newRefreshToken = refreshResponse.body.data.refreshToken;

    // Log out using the newly generated token.
    const logoutResponse = await request(app)
      .post('/api/auth/logout')
      .send({ refreshToken: newRefreshToken });

    expect(logoutResponse.status).toBe(200);

    const storedTokens = await prisma.refreshToken.findMany({
      where: { userId },
    });

    expect(storedTokens.length).toBe(2);

    expect(storedTokens.every((token) => token.revokedAt !== null)).toBe(true);
  });

  // 3. Invalid refresh token
  it('should handle an invalid refresh token without revealing token existence', async () => {
    const response = await request(app).post('/api/auth/logout').send({
      refreshToken: 'invalid-refresh-token',
    });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Logged out successfully');
  });

  // 4. Missing refresh token
  it('should return 400 when refresh token is missing', async () => {
    const response = await request(app).post('/api/auth/logout').send({});

    expect(response.status).toBe(400);
  });

  // 5. Repeated logout
  it('should allow repeated logout requests', async () => {
    const refreshToken = await loginAndGetRefreshToken();

    const firstResponse = await request(app).post('/api/auth/logout').send({ refreshToken });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await request(app).post('/api/auth/logout').send({ refreshToken });

    expect(secondResponse.status).toBe(200);

    expect(secondResponse.body.message).toBe('Logged out successfully');
  });
});

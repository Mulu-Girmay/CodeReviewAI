import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';

const testEmail = 'login-test@example.com';
const testPassword = 'StrongPassword123!';

describe('POST /api/auth/login (Integration)', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    const passwordHash = await argon2.hash(testPassword);

    await prisma.user.create({
      data: {
        name: 'Login Test User',
        email: testEmail,
        passwordHash,
        role: 'DEVELOPER',
        status: 'ACTIVE',
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: testEmail },
    });

    await prisma.$disconnect();
  });

  it('should log in an active user successfully', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(response.status).toBe(200);

    expect(response.body.data).toBeDefined();

    // Verify that refresh-token information was persisted.
    const user = await prisma.user.findFirst({
      where: { email: testEmail },
    });

    expect(user).not.toBeNull();

    const refreshTokens = await prisma.refreshToken.findMany({
      where: { userId: user!.id },
    });

    expect(refreshTokens.length).toBeGreaterThan(0);
  });

  it('should return 401 when password is incorrect', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: 'WrongPassword123!',
    });

    expect(response.status).toBe(401);

    const user = await prisma.user.findFirst({
      where: { email: testEmail },
    });

    expect(user).not.toBeNull();

    const refreshTokens = await prisma.refreshToken.findMany({
      where: { userId: user!.id },
    });

    expect(refreshTokens).toHaveLength(0);
  });
  it('should return 401 when email does not exist', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'unknown@example.com',
      password: testPassword,
    });

    expect(response.status).toBe(401);
  });
  it('should return 403 when account is not verified', async () => {
    await prisma.user.updateMany({
      where: { email: testEmail },
      data: { status: 'PENDING_VERIFICATION' },
    });

    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(response.status).toBe(403);

    const user = await prisma.user.findFirst({
      where: { email: testEmail },
    });

    const refreshTokens = await prisma.refreshToken.findMany({
      where: { userId: user!.id },
    });

    expect(refreshTokens).toHaveLength(0);
  });
  it('should return 403 when account is disabled', async () => {
    await prisma.user.updateMany({
      where: { email: testEmail },
      data: { status: 'DISABLED' },
    });

    const response = await request(app).post('/api/auth/login').send({
      email: testEmail,
      password: testPassword,
    });

    expect(response.status).toBe(403);

    const user = await prisma.user.findFirst({
      where: { email: testEmail },
    });

    const refreshTokens = await prisma.refreshToken.findMany({
      where: { userId: user!.id },
    });

    expect(refreshTokens).toHaveLength(0);
  });
  it('should return 400 when email format is invalid', async () => {
    const response = await request(app).post('/api/auth/login').send({
      email: 'invalid-email',
      password: testPassword,
    });

    expect(response.status).toBe(400);
  });
});

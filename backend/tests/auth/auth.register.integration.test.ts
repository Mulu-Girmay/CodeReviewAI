import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';

vi.mock('../../src/infrastructure/email/email.js', () => ({
  emailService: {
    sendEmail: vi.fn().mockResolvedValue(undefined),
  },
}));

import app from '../../src/app.js';
import { prisma } from '../../src/infrastructure/database/db.js';

describe('POST /api/auth/register (Integration)', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['integration-test@example.com', 'duplicate@example.com'],
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should register a new user successfully', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Integration Test',
      email: 'integration-test@example.com',
      password: 'StrongPassword123!',
    });

    console.log('Registration response:', response.body);
    expect(response.status).toBe(201);
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.email).toBe('integration-test@example.com');
    expect(response.body.data.status).toBe('PENDING_VERIFICATION');
  });
  it('should return 400 when required fields are missing', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'integration-test@example.com',
    });

    expect(response.status).toBe(400);
  });
  it('should return 400 when email is invalid', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Integration Test',
      email: 'invalid-email',
      password: 'StrongPassword123!',
    });

    expect(response.status).toBe(400);
  });
  it('should return 400 when password is too weak', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Integration Test',
      email: 'weak-password@example.com',
      password: '123',
    });

    expect(response.status).toBe(400);
  });
  it('should return 409 when email is already registered', async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Existing User',
        email: 'duplicate@example.com',
        passwordHash: 'some-hash',
        role: 'DEVELOPER',
        status: 'PENDING_VERIFICATION',
      },
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Another User',
      email: user.email,
      password: 'StrongPassword123!',
    });

    expect(response.status).toBe(409);
  });
});

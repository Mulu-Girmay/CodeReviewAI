import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

import app from '../../src/app.js';
import { AppError } from '../../src/common/errors/app-error.js';

const { registerUserMock } = vi.hoisted(() => ({
  registerUserMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.service.js', () => ({
  registerUser: registerUserMock,
}));

describe('POST /api/auth/register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should register a user successfully', async () => {
    registerUserMock.mockResolvedValue({
      id: 'user-123',
      name: 'Mulu',
      email: 'developer@example.com',
      role: 'DEVELOPER',
      status: 'PENDING_VERIFICATION',
      createdAt: new Date(),
    });

    const response = await request(app).post('/api/auth/register').send({
      name: 'Mulu',
      email: 'developer@example.com',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe('Registration successful');
    expect(response.body.data.email).toBe('developer@example.com');

    expect(registerUserMock).toHaveBeenCalledOnce();
  });

  it('should reject an invalid email', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Mulu',
      email: 'invalid-email',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(400);
    expect(registerUserMock).not.toHaveBeenCalled();
  });

  it('should reject a request with missing required fields', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Mulu',
      email: 'developer@example.com',
    });

    expect(response.status).toBe(400);
    expect(registerUserMock).not.toHaveBeenCalled();
  });

  it('should return 409 when the email is already registered', async () => {
    registerUserMock.mockRejectedValue(new AppError('Email is already registered', 409));

    const response = await request(app).post('/api/auth/register').send({
      name: 'Mulu',
      email: 'developer@example.com',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(409);
    expect(registerUserMock).toHaveBeenCalledOnce();
  });
});

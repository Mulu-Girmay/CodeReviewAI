import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

import app from '../../src/app.js';
import { AppError } from '../../src/common/errors/app-error.js';

const { registerUserMock, loginUserMock, requestPasswordResetMock, resetUserPasswordMock } =
  vi.hoisted(() => ({
    registerUserMock: vi.fn(),
    loginUserMock: vi.fn(),
    requestPasswordResetMock: vi.fn(),
    resetUserPasswordMock: vi.fn(),
  }));

vi.mock('../../src/modules/auth/auth.service.js', () => ({
  registerUser: registerUserMock,
  loginUser: loginUserMock,
  requestPasswordReset: requestPasswordResetMock,
  resetUserPassword: resetUserPasswordMock,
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
  it('should login successfully', async () => {
    loginUserMock.mockResolvedValue({
      user: {
        id: 'user-123',
        name: 'Mulu',
        email: 'developer@example.com',
        role: 'DEVELOPER',
      },
      tokens: {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      },
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'developer@example.com',
      password: 'StrongPassword123',
    });

    expect(response.status).toBe(200);
    expect(response.body.data.tokens.accessToken).toBe('access-token');
    expect(response.body.data.tokens.refreshToken).toBe('refresh-token');
  });
});

describe('Password reset routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns the generic response for a forgot-password request', async () => {
    requestPasswordResetMock.mockResolvedValue({
      message: 'If an eligible account exists, a password reset email will be sent.',
    });

    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'developer@example.com' });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/If an eligible account exists/);
    expect(requestPasswordResetMock).toHaveBeenCalledWith({ email: 'developer@example.com' });
  });

  it('rejects an invalid forgot-password email', async () => {
    const response = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'invalid-email' });

    expect(response.status).toBe(400);
    expect(requestPasswordResetMock).not.toHaveBeenCalled();
  });

  it('resets the password using a valid request body', async () => {
    resetUserPasswordMock.mockResolvedValue({
      message: 'Password has been reset successfully',
    });

    const response = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'a'.repeat(64), password: 'NewStrongPassword123' });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Password has been reset successfully');
    expect(resetUserPasswordMock).toHaveBeenCalledWith({
      token: 'a'.repeat(64),
      password: 'NewStrongPassword123',
    });
  });

  it('rejects a weak reset password', async () => {
    const response = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'a'.repeat(64), password: 'short' });

    expect(response.status).toBe(400);
    expect(resetUserPasswordMock).not.toHaveBeenCalled();
  });
});

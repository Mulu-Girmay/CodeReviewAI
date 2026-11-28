import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

import app from '../../src/app.js';
import { AppError } from '../../src/common/errors/app-error.js';

const { loginUserMock, requestPasswordResetMock } = vi.hoisted(() => ({
  loginUserMock: vi.fn(),
  requestPasswordResetMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.service.js', () => ({
  registerUser: vi.fn(),
  loginUser: loginUserMock,
  logoutUser: vi.fn(),
  refreshUserTokens: vi.fn(),
  verifyEmail: vi.fn(),
  resendVerificationEmail: vi.fn(),
  requestPasswordReset: requestPasswordResetMock,
  resetUserPassword: vi.fn(),
}));

describe('Auth rate limits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('limits repeated failed login attempts by IP', async () => {
    loginUserMock.mockRejectedValue(new AppError('Invalid email or password', 401));

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'developer@example.com', password: 'wrong-password' });
      expect(response.status).toBe(401);
    }

    const limitedResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: 'developer@example.com', password: 'wrong-password' });

    expect(limitedResponse.status).toBe(429);
  });

  it('limits repeated forgot-password requests by IP', async () => {
    requestPasswordResetMock.mockResolvedValue({
      message: 'If an eligible account exists, a password reset email will be sent.',
    });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'developer@example.com' });
      expect(response.status).toBe(200);
    }

    const limitedResponse = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'developer@example.com' });

    expect(limitedResponse.status).toBe(429);
  });
});

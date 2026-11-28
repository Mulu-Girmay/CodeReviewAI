import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import type {} from '../../src/types/express.js';
import { authenticate } from '../../src/middleware/authenticate.js';
import { verifyAccessToken } from '../../src/modules/auth/auth.token.js';

const { findUserByIdMock } = vi.hoisted(() => ({
  findUserByIdMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.token.js', () => ({
  verifyAccessToken: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserById: findUserByIdMock,
}));

const verifyAccessTokenMock = vi.mocked(verifyAccessToken);

import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';

const app = express();

app.get('/protected', authenticate, (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});

app.use(exceptionHandler);

describe('Authentication Middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    findUserByIdMock.mockResolvedValue({
      id: 'user-123',
      role: 'DEVELOPER',
      status: 'ACTIVE',
      authTokenVersion: 0,
    });
  });

  it('should return 401 when Authorization header is missing', async () => {
    const response = await request(app).get('/protected');

    expect(response.status).toBe(401);
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
  });
  it('should return 401 when Authorization header is malformed', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'InvalidToken abc123');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid authorization header');
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
  });
  it('should return 401 when access token is invalid', async () => {
    verifyAccessTokenMock.mockImplementation(() => {
      throw new Error('Invalid token');
    });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid or expired access token');
    expect(verifyAccessTokenMock).toHaveBeenCalledWith('invalid-token');
  });
  it('should attach authenticated user to request when token is valid', async () => {
    verifyAccessTokenMock.mockReturnValue({
      sub: 'user-123',
      type: 'access',
      role: 'DEVELOPER',
      authTokenVersion: 0,
    });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer valid-access-token');

    expect(response.status).toBe(200);

    expect(response.body.user).toEqual({
      id: 'user-123',
      role: 'DEVELOPER',
    });

    expect(verifyAccessTokenMock).toHaveBeenCalledWith('valid-access-token');
  });

  it('should reject a token invalidated by a password reset', async () => {
    verifyAccessTokenMock.mockReturnValue({
      sub: 'user-123',
      type: 'access',
      role: 'DEVELOPER',
      authTokenVersion: 0,
    });
    findUserByIdMock.mockResolvedValue({
      id: 'user-123',
      role: 'DEVELOPER',
      status: 'ACTIVE',
      authTokenVersion: 1,
    });

    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer old-access-token');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid or expired access token');
  });
});

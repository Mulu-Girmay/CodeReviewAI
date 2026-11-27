import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import type {} from '../../src/types/express.js';
import { authenticate } from '../../src/middleware/authenticate.js';
import { verifyAccessToken } from '../../src/modules/auth/auth.token.js';

vi.mock('../../src/modules/auth/auth.token.js', () => ({
  verifyAccessToken: vi.fn(),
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
});

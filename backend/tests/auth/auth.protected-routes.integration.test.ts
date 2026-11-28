import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';

import protectedTestRouter from './helpers/protected-test.routes.js';
import { generateAccessToken } from '../../src/modules/auth/auth.token.js';
import { env } from '../../src/config/environment.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';

vi.mock('../../src/modules/auth/auth.repository.js', () => ({
  findUserById: vi.fn(async (id: string) => ({
    id,
    role: id === administratorId ? 'ADMINISTRATOR' : 'DEVELOPER',
    status: 'ACTIVE',
    authTokenVersion: 0,
  })),
}));

const app = express();

app.use(express.json());
app.use('/test/protected', protectedTestRouter);
app.use(exceptionHandler);

const developerId = randomUUID();
const administratorId = randomUUID();

const developerToken = generateAccessToken(developerId, 'DEVELOPER');

const administratorToken = generateAccessToken(administratorId, 'ADMINISTRATOR');

const expiredToken = jwt.sign(
  {
    type: 'access',
    role: 'DEVELOPER',
  },
  env.JWT_ACCESS_SECRET,
  {
    subject: randomUUID(),
    expiresIn: -1,
    algorithm: 'HS256',
  },
);

describe('Protected Routes and RBAC Integration', () => {
  // 1. Missing token
  it('should reject requests without an access token', async () => {
    const response = await request(app).get('/test/protected/developer');

    expect(response.status).toBe(401);
  });

  // 2. Malformed authorization header
  it('should reject malformed authorization headers', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', 'InvalidToken');

    expect(response.status).toBe(401);
  });

  // 3. Invalid token
  it('should reject invalid access tokens', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', 'Bearer invalid.token.value');

    expect(response.status).toBe(401);
  });

  // 4. Expired token
  it('should reject expired access tokens', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
  });

  // 5. Valid developer token
  it('should allow developers to access developer routes', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', `Bearer ${developerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Developer access granted');
    expect(response.body.user.id).toBe(developerId);
    expect(response.body.user.role).toBe('DEVELOPER');
  });

  // 6. Developer accessing administrator route
  it('should reject administrators accessing developer-only routes', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', `Bearer ${administratorToken}`);

    expect(response.status).toBe(403);
  });

  // 7. Administrator accessing administrator route
  it('should allow administrators to access administrator routes', async () => {
    const response = await request(app)
      .get('/test/protected/administrator')
      .set('Authorization', `Bearer ${administratorToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Administrator access granted');
    expect(response.body.user.id).toBe(administratorId);
    expect(response.body.user.role).toBe('ADMINISTRATOR');
  });

  it('should reject administrators accessing developer-only routes', async () => {
    const response = await request(app)
      .get('/test/protected/developer')
      .set('Authorization', `Bearer ${administratorToken}`);

    expect(response.status).toBe(403);
  });
});

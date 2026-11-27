import express from 'express';
import request from 'supertest';
import { describe, it, expect } from 'vitest';

import { authorize } from '../../src/middleware/authorize.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';

const createTestApp = (role?: 'DEVELOPER' | 'ADMINISTRATOR') => {
  const app = express();

  app.get(
    '/admin',
    (req, _res, next) => {
      if (role) {
        req.user = {
          id: 'user-123',
          role,
        };
      }
      next();
    },
    authorize('ADMINISTRATOR'),
    (_req, res) => {
      res.status(200).json({ message: 'Access granted' });
    },
  );

  app.get(
    '/shared',
    (req, _res, next) => {
      if (role) {
        req.user = {
          id: 'user-123',
          role,
        };
      }
      next();
    },
    authorize('DEVELOPER', 'ADMINISTRATOR'),
    (_req, res) => {
      res.status(200).json({ message: 'Access granted' });
    },
  );

  app.use(exceptionHandler);

  return app;
};

describe('Authorization Middleware', () => {
  it('should return 401 when user is not authenticated', async () => {
    const app = createTestApp();

    const response = await request(app).get('/admin');

    expect(response.status).toBe(401);
  });

  it('should return 403 when developer accesses admin route', async () => {
    const app = createTestApp('DEVELOPER');

    const response = await request(app).get('/admin');

    expect(response.status).toBe(403);
  });

  it('should allow administrator to access admin route', async () => {
    const app = createTestApp('ADMINISTRATOR');

    const response = await request(app).get('/admin');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Access granted');
  });

  it('should allow developer to access shared route', async () => {
    const app = createTestApp('DEVELOPER');

    const response = await request(app).get('/shared');

    expect(response.status).toBe(200);
  });
});

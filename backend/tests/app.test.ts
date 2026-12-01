import { describe, expect, it } from 'vitest';
import request from 'supertest';

import app from '../src/app.js';

describe('Express application', () => {
  it('should return API health status', async () => {
    const response = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.body).toEqual({
      status: 'ok',
      message: 'API is running',
    });
  });

  it('should allow browser preflight requests from the configured frontend origin', async () => {
    const response = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type');

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['access-control-allow-headers']).toBe('Authorization, Content-Type');
  });

  it('should allow the loopback alias in development', async () => {
    const response = await request(app).get('/api/health').set('Origin', 'http://127.0.0.1:5173');

    expect(response.headers['access-control-allow-origin']).toBe('http://127.0.0.1:5173');
  });

  it('should not allow an unconfigured origin', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'https://untrusted.example');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('should return 404 for an unknown route', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
  });
});

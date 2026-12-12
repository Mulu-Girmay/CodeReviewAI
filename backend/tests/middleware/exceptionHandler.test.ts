import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loggerErrorMock } = vi.hoisted(() => ({
  loggerErrorMock: vi.fn(),
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: {
    error: loggerErrorMock,
  },
}));

import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';

const app = express();
app.use(express.json({ limit: '100b' }));
app.get('/failure', (_req, _res, next) => {
  next(new Error('Test failure'));
});
app.post('/sensitive-failure', (req, _res, next) => {
  next(new Error(String(req.body.sourceCode)));
});
app.post('/echo', (req, res) => {
  res.status(200).json(req.body);
});
app.use(exceptionHandler);

describe('exceptionHandler', () => {
  beforeEach(() => {
    loggerErrorMock.mockClear();
  });

  it('does not include query parameters in error logs', async () => {
    await request(app).get('/failure?access_token=sensitive-test-token').expect(500);

    expect(loggerErrorMock).toHaveBeenCalledOnce();
    const loggedData = loggerErrorMock.mock.calls[0][1];
    expect(loggedData.path).toBe('/failure');
    expect(JSON.stringify(loggedData)).not.toContain('sensitive-test-token');
  });

  it('does not log request bodies or authorization headers', async () => {
    const sourceCode = 'sensitive-source-code-sentinel';
    const authorization = 'Bearer sensitive-access-token-sentinel';
    const password = 'sensitive-password-sentinel';

    await request(app)
      .post('/sensitive-failure?refresh_token=sensitive-refresh-token-sentinel')
      .set('Authorization', authorization)
      .send({ sourceCode, password })
      .expect(500);

    expect(loggerErrorMock).toHaveBeenCalledOnce();
    const loggedData = JSON.stringify(loggerErrorMock.mock.calls[0]);
    expect(loggedData).not.toContain(sourceCode);
    expect(loggedData).not.toContain(authorization);
    expect(loggedData).not.toContain(password);
    expect(loggedData).not.toContain('sensitive-refresh-token-sentinel');
  });

  it('returns 400 for malformed JSON payloads instead of 500', async () => {
    const response = await request(app)
      .post('/echo')
      .set('Content-Type', 'application/json')
      .send('{"invalid":');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid JSON payload');
  });

  it('returns 413 for oversized payloads instead of 500', async () => {
    const response = await request(app)
      .post('/echo')
      .send({ data: 'a'.repeat(500) });

    expect(response.status).toBe(413);
    expect(response.body.message).toBe('Request payload too large');
  });
});

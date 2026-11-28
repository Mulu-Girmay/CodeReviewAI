import { describe, expect, it } from 'vitest';
import request from 'supertest';

import { createExpressApp } from '../../src/config/express.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { validateRequest } from '../../src/middleware/validateRequest.js';
import {
  reviewIdParamsSchema,
  reviewListQuerySchema,
  reviewSubmissionSchema,
} from '../../src/modules/reviews/review.validation.js';

const createValidationTestApp = () => {
  const app = createExpressApp();

  app.post('/api/reviews', validateRequest(reviewSubmissionSchema), (_req, res) => {
    res.status(200).json({ accepted: true });
  });
  app.get('/api/reviews', validateRequest(reviewListQuerySchema, 'query'), (req, res) => {
    res.status(200).json(req.query);
  });
  app.get('/api/reviews/:reviewId', validateRequest(reviewIdParamsSchema, 'params'), (req, res) => {
    res.status(200).json(req.params);
  });

  app.use(exceptionHandler);

  return app;
};

describe('Review request validation middleware', () => {
  it('accepts a source payload at the 1 MiB byte limit', async () => {
    const app = createValidationTestApp();

    const response = await request(app)
      .post('/api/reviews')
      .send({
        inputType: 'PASTE',
        programmingLanguage: 'JAVASCRIPT',
        sourceCode: 'a'.repeat(1024 * 1024),
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accepted: true });
  });

  it('returns 400 for a request rejected by the schema', async () => {
    const app = createValidationTestApp();

    const response = await request(app).post('/api/reviews').send({
      inputType: 'PASTE',
      programmingLanguage: 'JAVASCRIPT',
      sourceCode: 'console.log("review me")',
      fileName: 'main.js',
    });

    expect(response.status).toBe(400);
  });

  it('makes transformed query values available to the route handler', async () => {
    const app = createValidationTestApp();

    const response = await request(app).get('/api/reviews?page=2&limit=5&status=PENDING');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      page: 2,
      limit: 5,
      status: 'PENDING',
    });
  });

  it('rejects userId in query parameters and malformed review IDs', async () => {
    const app = createValidationTestApp();

    const listResponse = await request(app).get('/api/reviews?userId=another-user');
    const detailResponse = await request(app).get('/api/reviews/not-a-uuid');

    expect(listResponse.status).toBe(400);
    expect(detailResponse.status).toBe(400);
  });
});

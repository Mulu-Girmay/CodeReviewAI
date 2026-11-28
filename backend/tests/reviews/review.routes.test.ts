import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

import { createExpressApp } from '../../src/config/express.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { InputType, ProgrammingLanguage } from '../../src/generated/prisma/enums.js';

const { authenticateMock, createReviewMock, getReviewMock, listReviewsMock, authenticatedUser } =
  vi.hoisted(() => ({
    authenticateMock: vi.fn(),
    createReviewMock: vi.fn(),
    getReviewMock: vi.fn(),
    listReviewsMock: vi.fn(),
    authenticatedUser: {
      id: 'authenticated-developer',
      role: 'DEVELOPER',
    },
  }));

vi.mock('../../src/middleware/authenticate.js', () => ({
  authenticate: authenticateMock,
}));

vi.mock('../../src/modules/reviews/review.service.js', () => ({
  createReview: createReviewMock,
  getReview: getReviewMock,
  listReviews: listReviewsMock,
}));

import reviewRouter from '../../src/modules/reviews/review.routes.js';

const app = createExpressApp();
app.use('/api/reviews', reviewRouter);
app.use(exceptionHandler);

describe('POST /api/reviews', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authenticatedUser.id = 'authenticated-developer';
    authenticatedUser.role = 'DEVELOPER';
    authenticateMock.mockImplementation((req, _res, next) => {
      req.user = authenticatedUser;
      next();
    });
    createReviewMock.mockResolvedValue({ id: 'review-123', status: 'PENDING' });
    listReviewsMock.mockResolvedValue({
      reviews: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    getReviewMock.mockResolvedValue({
      id: '2f5c27cf-9502-4c33-9ef8-fd5e66eb7b83',
      status: 'COMPLETED',
      findings: [],
    });
  });

  it('creates a review using the authenticated user and validated request input', async () => {
    const input = {
      inputType: InputType.PASTE,
      programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
      sourceCode: 'const answer = 42;',
    };

    const response = await request(app).post('/api/reviews').send(input);

    expect(response.status).toBe(201);
    expect(response.body.data.id).toBe('review-123');
    expect(createReviewMock).toHaveBeenCalledWith(authenticatedUser, input);
  });

  it('rejects a userId supplied in the request body', async () => {
    const response = await request(app).post('/api/reviews').send({
      inputType: InputType.PASTE,
      programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
      sourceCode: 'const answer = 42;',
      userId: 'attacker-chosen-user',
    });

    expect(response.status).toBe(400);
    expect(createReviewMock).not.toHaveBeenCalled();
  });

  it('lists only the authenticated developer reviews with validated filters', async () => {
    const reviews = [{ id: 'review-456', status: 'COMPLETED' }];
    listReviewsMock.mockResolvedValue({
      reviews,
      pagination: { page: 2, limit: 5, total: 6, totalPages: 2 },
    });

    const response = await request(app).get('/api/reviews?page=2&limit=5&status=COMPLETED');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Reviews retrieved successfully',
      data: {
        reviews,
        pagination: { page: 2, limit: 5, total: 6, totalPages: 2 },
      },
    });
    expect(listReviewsMock).toHaveBeenCalledWith('authenticated-developer', {
      page: 2,
      limit: 5,
      status: 'COMPLETED',
    });
  });

  it('returns an empty list with default pagination', async () => {
    const response = await request(app).get('/api/reviews');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      reviews: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
    expect(listReviewsMock).toHaveBeenCalledWith('authenticated-developer', {
      page: 1,
      limit: 10,
    });
  });

  it('returns a generic server error when review listing fails', async () => {
    listReviewsMock.mockRejectedValue(new Error('Database connection details'));

    const response = await request(app).get('/api/reviews');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Internal server error');
  });

  it('rejects a client-supplied userId in list query parameters', async () => {
    const response = await request(app).get('/api/reviews?userId=another-user');

    expect(response.status).toBe(400);
    expect(listReviewsMock).not.toHaveBeenCalled();
  });

  it('enforces the maximum page size', async () => {
    const response = await request(app).get('/api/reviews?limit=21');

    expect(response.status).toBe(400);
    expect(listReviewsMock).not.toHaveBeenCalled();
  });

  it('rejects administrators from developer review retrieval routes', async () => {
    authenticatedUser.role = 'ADMINISTRATOR';

    const listResponse = await request(app).get('/api/reviews');
    const detailResponse = await request(app).get(
      '/api/reviews/2f5c27cf-9502-4c33-9ef8-fd5e66eb7b83',
    );

    expect(listResponse.status).toBe(403);
    expect(detailResponse.status).toBe(403);
    expect(listReviewsMock).not.toHaveBeenCalled();
    expect(getReviewMock).not.toHaveBeenCalled();
  });

  it('retrieves a review and its findings without returning source code', async () => {
    const reviewId = '2f5c27cf-9502-4c33-9ef8-fd5e66eb7b83';

    const response = await request(app).get(`/api/reviews/${reviewId}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Review retrieved successfully',
      data: {
        id: reviewId,
        status: 'COMPLETED',
        findings: [],
      },
    });
    expect(response.body.data).not.toHaveProperty('sourceCode');
    expect(getReviewMock).toHaveBeenCalledWith('authenticated-developer', reviewId);
  });

  it('rejects malformed detail IDs before calling the service', async () => {
    const response = await request(app).get('/api/reviews/not-a-uuid');

    expect(response.status).toBe(400);
    expect(getReviewMock).not.toHaveBeenCalled();
  });
});

import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import request from 'supertest';

import { createExpressApp } from '../../src/config/express.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import {
  FindingCategory,
  FindingSeverity,
  InputType,
  ProgrammingLanguage,
  ReviewStatus,
  UserRole,
  UserStatus,
} from '../../src/generated/prisma/enums.js';
import { generateAccessToken } from '../../src/modules/auth/auth.token.js';
import { createReview, transitionReviewStatus } from '../../src/modules/reviews/review.service.js';
import reviewRouter from '../../src/modules/reviews/review.routes.js';

const app = createExpressApp();
app.use('/api/reviews', reviewRouter);
app.use(exceptionHandler);

const createdUserIds: string[] = [];

const createUser = async (role: UserRole = UserRole.DEVELOPER) => {
  const user = await prisma.user.create({
    data: {
      name: 'Review Retrieval Test',
      email: `review-retrieval-${randomUUID()}@example.test`,
      passwordHash: 'test-only-not-a-real-password-hash',
      role,
      status: UserStatus.ACTIVE,
    },
  });

  createdUserIds.push(user.id);
  return user;
};

const createUserReview = async (userId: string, sourceCode: string) => {
  return createReview(
    { id: userId, role: 'DEVELOPER' },
    {
      inputType: InputType.PASTE,
      programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
      sourceCode,
    },
  );
};

const setReviewCreatedAt = async (reviewId: string, createdAt: Date) => {
  await prisma.review.update({
    where: { id: reviewId },
    data: { createdAt },
  });
};

const authorization = (user: { id: string; role: UserRole; authTokenVersion: number }) =>
  `Bearer ${generateAccessToken(user.id, user.role, user.authTokenVersion)}`;

afterEach(async () => {
  const userIds = createdUserIds.splice(0);
  if (userIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
});

describe('Review retrieval API', () => {
  it('lists only the owner reviews, newest first, with pagination and status filtering', async () => {
    const owner = await createUser();
    const otherUser = await createUser();

    const oldest = await createUserReview(owner.id, 'const oldest = 1;');
    const middle = await createUserReview(owner.id, 'const middle = 2;');
    const newest = await createUserReview(owner.id, 'const newest = 3;');
    await createUserReview(otherUser.id, 'const foreign = 4;');

    await transitionReviewStatus({
      reviewId: newest.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await transitionReviewStatus({
      reviewId: newest.id,
      newStatus: ReviewStatus.COMPLETED,
      summary: 'Completed test review',
    });

    await setReviewCreatedAt(oldest.id, new Date('2026-01-01T00:00:00.000Z'));
    await setReviewCreatedAt(middle.id, new Date('2026-02-01T00:00:00.000Z'));
    await setReviewCreatedAt(newest.id, new Date('2026-03-01T00:00:00.000Z'));

    const firstPage = await request(app)
      .get('/api/reviews?page=1&limit=2')
      .set('Authorization', authorization(owner));

    expect(firstPage.status).toBe(200);
    expect(firstPage.body.data.reviews.map((review: { id: string }) => review.id)).toEqual([
      newest.id,
      middle.id,
    ]);
    expect(firstPage.body.data.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
    });
    expect(firstPage.body.data.reviews[0]).not.toHaveProperty('sourceCode');
    expect(firstPage.body.data.reviews[0]).not.toHaveProperty('userId');
    expect(firstPage.body.data.reviews[0]).not.toHaveProperty('contentHash');

    const secondPage = await request(app)
      .get('/api/reviews?page=2&limit=2')
      .set('Authorization', authorization(owner));

    expect(secondPage.body.data.reviews.map((review: { id: string }) => review.id)).toEqual([
      oldest.id,
    ]);

    const completedReviews = await request(app)
      .get('/api/reviews?status=COMPLETED')
      .set('Authorization', authorization(owner));

    expect(completedReviews.status).toBe(200);
    expect(completedReviews.body.data.reviews.map((review: { id: string }) => review.id)).toEqual([
      newest.id,
    ]);
    expect(completedReviews.body.data.pagination.total).toBe(1);
    expect(completedReviews.body.data.reviews[0].summary).toBe('Completed test review');
  });

  it('returns an empty list with default pagination and rejects client-supplied user IDs', async () => {
    const owner = await createUser();
    const token = authorization(owner);

    const emptyList = await request(app).get('/api/reviews').set('Authorization', token);

    expect(emptyList.status).toBe(200);
    expect(emptyList.body.data).toEqual({
      reviews: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });

    const manipulatedOwner = await request(app)
      .get(`/api/reviews?userId=${owner.id}`)
      .set('Authorization', token);

    expect(manipulatedOwner.status).toBe(400);
  });

  it('returns findings for an owned review without source or internal fields', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id, 'const secretSource = true;');
    const finding = await prisma.finding.create({
      data: {
        reviewId: review.id,
        category: FindingCategory.BUG,
        severity: FindingSeverity.HIGH,
        title: 'Potential issue',
        description: 'A test finding description',
        explanation: 'A test explanation',
        lineStart: 1,
        lineEnd: 1,
        recommendation: 'Review this code path',
        suggestedCode: 'const safe = true;',
      },
    });

    const response = await request(app)
      .get(`/api/reviews/${review.id}`)
      .set('Authorization', authorization(owner));

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(review.id);
    expect(response.body.data.findings).toHaveLength(1);
    expect(response.body.data.findings[0].id).toBe(finding.id);
    expect(Object.keys(response.body.data).sort()).toEqual(
      [
        'id',
        'inputType',
        'fileName',
        'programmingLanguage',
        'status',
        'lineCount',
        'attemptCount',
        'reused',
        'explanationLevel',
        'summary',
        'fixedCode',
        'provider',
        'model',
        'promptVersion',
        'failureReason',
        'failureMessage',
        'startedAt',
        'finishedAt',
        'expiresAt',
        'createdAt',
        'updatedAt',
        'source',
        'findings',
        'statusHistory',
      ].sort(),
    );
    expect(Object.keys(response.body.data.findings[0]).sort()).toEqual(
      [
        'id',
        'category',
        'severity',
        'title',
        'description',
        'explanation',
        'lineStart',
        'lineEnd',
        'locationUnverified',
        'recommendation',
        'suggestedCode',
        'guidelineRefs',
        'createdAt',
      ].sort(),
    );
    expect(response.body.data.fileName).toBeNull();
    expect(response.body.data.summary).toBeNull();
    expect(response.body.data.startedAt).toBeNull();
    expect(response.body.data.finishedAt).toBeNull();
    expect(response.body.data).not.toHaveProperty('sourceCode');
    expect(response.body.data).not.toHaveProperty('userId');
    expect(response.body.data).not.toHaveProperty('contentHash');
  });

  it('returns 404 for another owner and nonexistent reviews', async () => {
    const owner = await createUser();
    const otherUser = await createUser();
    const review = await createUserReview(owner.id, 'const ownerOnly = true;');
    const otherToken = authorization(otherUser);

    const inaccessible = await request(app)
      .get(`/api/reviews/${review.id}?userId=${owner.id}`)
      .set('Authorization', otherToken);
    const nonexistent = await request(app)
      .get(`/api/reviews/${randomUUID()}`)
      .set('Authorization', otherToken);

    expect(inaccessible.status).toBe(404);
    expect(nonexistent.status).toBe(404);
  });

  it('rejects missing and invalid authentication and non-developer roles', async () => {
    const administrator = await createUser(UserRole.ADMINISTRATOR);

    const missingAuthentication = await request(app).get('/api/reviews');
    const invalidAuthentication = await request(app)
      .get(`/api/reviews/${randomUUID()}`)
      .set('Authorization', 'Bearer invalid.token.value');
    const unauthorizedRole = await request(app)
      .get('/api/reviews')
      .set('Authorization', authorization(administrator));

    expect(missingAuthentication.status).toBe(401);
    expect(invalidAuthentication.status).toBe(401);
    expect(unauthorizedRole.status).toBe(403);
  });

  it('rejects invalid pagination, status, and review IDs', async () => {
    const owner = await createUser();
    const token = authorization(owner);

    const invalidPage = await request(app).get('/api/reviews?page=0').set('Authorization', token);
    const malformedPage = await request(app)
      .get('/api/reviews?page=1&page=2')
      .set('Authorization', token);
    const oversizedLimit = await request(app)
      .get('/api/reviews?limit=21')
      .set('Authorization', token);
    const invalidStatus = await request(app)
      .get('/api/reviews?status=UNKNOWN')
      .set('Authorization', token);
    const invalidReviewId = await request(app)
      .get('/api/reviews/not-a-uuid')
      .set('Authorization', token);

    expect(invalidPage.status).toBe(400);
    expect(malformedPage.status).toBe(400);
    expect(oversizedLimit.status).toBe(400);
    expect(invalidStatus.status).toBe(400);
    expect(invalidReviewId.status).toBe(400);
  });
});

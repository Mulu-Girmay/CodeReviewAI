import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import request from 'supertest';

import { createExpressApp } from '../../src/config/express.js';
import { exceptionHandler } from '../../src/middleware/exceptionHandler.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import {
  FailureReason,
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
      name: 'Review Retry Test',
      email: `review-retry-${randomUUID()}@example.test`,
      passwordHash: 'test-only-not-a-real-password-hash',
      role,
      status: UserStatus.ACTIVE,
    },
  });

  createdUserIds.push(user.id);
  return user;
};

const createUserReview = async (userId: string, sourceCode = 'const answer = 42;') =>
  createReview(
    { id: userId, role: 'DEVELOPER' },
    {
      inputType: InputType.PASTE,
      programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
      sourceCode,
    },
  );

const authorization = (user: { id: string; role: UserRole; authTokenVersion: number }) =>
  `Bearer ${generateAccessToken(user.id, user.role, user.authTokenVersion)}`;

const retryRequest = (reviewId: string, token: string) =>
  request(app).post(`/api/reviews/${reviewId}/retry`).set('Authorization', token).send({});

const markReviewFailed = async (reviewId: string) => {
  await transitionReviewStatus({
    reviewId,
    newStatus: ReviewStatus.PROCESSING,
  });
  await transitionReviewStatus({
    reviewId,
    newStatus: ReviewStatus.FAILED,
    failureReason: FailureReason.TIMEOUT,
    failureMessage: 'Provider timed out',
  });
};

const markReviewFailedAfterPending = async (reviewId: string) => {
  await transitionReviewStatus({
    reviewId,
    newStatus: ReviewStatus.PROCESSING,
  });
  await transitionReviewStatus({
    reviewId,
    newStatus: ReviewStatus.FAILED,
    failureReason: FailureReason.TIMEOUT,
    failureMessage: 'Provider timed out',
  });
};

afterEach(async () => {
  const userIds = createdUserIds.splice(0);
  if (userIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
});

describe('POST /api/reviews/:reviewId/retry', () => {
  it('retries an owned failed review and preserves source and content hash', async () => {
    const owner = await createUser();
    const sourceCode = 'const retrySourceSentinel = true;';
    const review = await createUserReview(owner.id, sourceCode);
    const originalContentHash = review.contentHash;

    await markReviewFailed(review.id);

    const response = await retryRequest(review.id, authorization(owner));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Review retry prepared successfully',
      data: {
        reviewId: review.id,
        status: ReviewStatus.PENDING,
      },
    });
    expect(JSON.stringify(response.body)).not.toContain(sourceCode);
    expect(response.body.data).not.toHaveProperty('contentHash');
    expect(response.body.data).not.toHaveProperty('failureMessage');

    const [persistedReview, source, history] = await Promise.all([
      prisma.review.findUnique({
        where: { id: review.id },
        select: {
          status: true,
          contentHash: true,
          attemptCount: true,
          failureReason: true,
          failureMessage: true,
          startedAt: true,
          finishedAt: true,
        },
      }),
      prisma.reviewSource.findUnique({
        where: { reviewId: review.id },
        select: { sourceCode: true },
      }),
      prisma.reviewStatusHistory.findMany({
        where: { reviewId: review.id },
        orderBy: { createdAt: 'asc' },
        select: { previousStatus: true, newStatus: true, reason: true },
      }),
    ]);

    expect(persistedReview).toEqual({
      status: ReviewStatus.PENDING,
      contentHash: originalContentHash,
      attemptCount: 1,
      failureReason: null,
      failureMessage: null,
      startedAt: null,
      finishedAt: null,
    });
    expect(source?.sourceCode).toBe(sourceCode);
    expect(history).toEqual([
      {
        previousStatus: null,
        newStatus: ReviewStatus.PENDING,
        reason: 'Review submitted',
      },
      {
        previousStatus: ReviewStatus.PENDING,
        newStatus: ReviewStatus.PROCESSING,
        reason: null,
      },
      {
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.FAILED,
        reason: null,
      },
      {
        previousStatus: ReviewStatus.FAILED,
        newStatus: ReviewStatus.PENDING,
        reason: 'EXPLICIT_RETRY',
      },
    ]);
  });

  it('rejects retry unless the review is FAILED', async () => {
    const owner = await createUser();
    const pending = await createUserReview(owner.id);
    const processing = await createUserReview(owner.id);
    const completed = await createUserReview(owner.id);
    const cancelled = await createUserReview(owner.id);

    await transitionReviewStatus({
      reviewId: processing.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await transitionReviewStatus({
      reviewId: completed.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await transitionReviewStatus({
      reviewId: completed.id,
      newStatus: ReviewStatus.COMPLETED,
      summary: 'Completed review',
    });
    await transitionReviewStatus({
      reviewId: cancelled.id,
      newStatus: ReviewStatus.CANCELLED,
    });

    const responses = await Promise.all(
      [pending.id, processing.id, completed.id, cancelled.id].map((reviewId) =>
        retryRequest(reviewId, authorization(owner)),
      ),
    );

    expect(responses.map((response) => response.status)).toEqual([409, 409, 409, 409]);
  });

  it('hides other owners, validates IDs, and enforces authentication and developer role', async () => {
    const owner = await createUser();
    const otherDeveloper = await createUser();
    const administrator = await createUser(UserRole.ADMINISTRATOR);
    const review = await createUserReview(owner.id);
    await markReviewFailed(review.id);

    const inaccessible = await retryRequest(review.id, authorization(otherDeveloper));
    const missing = await retryRequest(randomUUID(), authorization(owner));
    const invalidId = await retryRequest('not-a-uuid', authorization(owner));
    const unauthenticated = await request(app).post(`/api/reviews/${review.id}/retry`).send({});
    const invalidToken = await request(app)
      .post(`/api/reviews/${review.id}/retry`)
      .set('Authorization', 'Bearer invalid.token.value')
      .send({});
    const unauthorizedRole = await retryRequest(review.id, authorization(administrator));

    expect(inaccessible.status).toBe(404);
    expect(missing.status).toBe(404);
    expect(invalidId.status).toBe(400);
    expect(unauthenticated.status).toBe(401);
    expect(invalidToken.status).toBe(401);
    expect(unauthorizedRole.status).toBe(403);
  });

  it('keeps explicit retry distinct from and does not reset the automatic timeout retry limit', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id);
    const token = authorization(owner);

    await transitionReviewStatus({
      reviewId: review.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await transitionReviewStatus({
      reviewId: review.id,
      newStatus: ReviewStatus.PENDING,
    });
    await markReviewFailedAfterPending(review.id);

    const retryResponse = await retryRequest(review.id, token);

    expect(retryResponse.status).toBe(200);

    await transitionReviewStatus({
      reviewId: review.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await expect(
      transitionReviewStatus({
        reviewId: review.id,
        newStatus: ReviewStatus.PENDING,
      }),
    ).rejects.toMatchObject({ statusCode: 409 });

    const retryHistory = await prisma.reviewStatusHistory.findMany({
      where: {
        reviewId: review.id,
        newStatus: ReviewStatus.PENDING,
      },
      orderBy: { createdAt: 'asc' },
      select: { previousStatus: true, reason: true },
    });
    expect(retryHistory).toEqual([
      { previousStatus: null, reason: 'Review submitted' },
      { previousStatus: ReviewStatus.PROCESSING, reason: 'TIMEOUT_RETRY' },
      { previousStatus: ReviewStatus.FAILED, reason: 'EXPLICIT_RETRY' },
    ]);
  });

  it('allows only one concurrent explicit retry and writes one retry history row', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id);
    await markReviewFailed(review.id);
    const token = authorization(owner);

    const responses = await Promise.all([
      retryRequest(review.id, token),
      retryRequest(review.id, token),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    await expect(
      prisma.reviewStatusHistory.count({
        where: {
          reviewId: review.id,
          previousStatus: ReviewStatus.FAILED,
          newStatus: ReviewStatus.PENDING,
          reason: 'EXPLICIT_RETRY',
        },
      }),
    ).resolves.toBe(1);
    await expect(
      prisma.review.findUnique({
        where: { id: review.id },
        select: { status: true, attemptCount: true },
      }),
    ).resolves.toEqual({
      status: ReviewStatus.PENDING,
      attemptCount: 1,
    });
  });
});

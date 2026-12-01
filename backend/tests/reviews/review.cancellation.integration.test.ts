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
import {
  findReviewLifecycleState,
  transitionReviewRecord,
} from '../../src/modules/reviews/review.repository.js';
import reviewRouter from '../../src/modules/reviews/review.routes.js';

const app = createExpressApp();
app.use('/api/reviews', reviewRouter);
app.use(exceptionHandler);

const createdUserIds: string[] = [];

const createUser = async (role: UserRole = UserRole.DEVELOPER) => {
  const user = await prisma.user.create({
    data: {
      name: 'Review Cancellation Test',
      email: `review-cancel-${randomUUID()}@example.test`,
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

const cancelRequest = (reviewId: string, token: string) =>
  request(app).post(`/api/reviews/${reviewId}/cancel`).set('Authorization', token).send({});

afterEach(async () => {
  const userIds = createdUserIds.splice(0);
  if (userIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
});

describe('POST /api/reviews/:reviewId/cancel', () => {
  it('cancels a pending review and records the owner-scoped transition', async () => {
    const owner = await createUser();
    const sourceCode = 'const cancellationSourceSentinel = true;';
    const review = await createUserReview(owner.id, sourceCode);

    const response = await cancelRequest(review.id, authorization(owner));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Review cancelled successfully',
      data: {
        reviewId: review.id,
        status: ReviewStatus.CANCELLED,
      },
    });
    expect(JSON.stringify(response.body)).not.toContain(sourceCode);

    const [persistedReview, history, source] = await Promise.all([
      prisma.review.findUnique({
        where: { id: review.id },
        select: { status: true, attemptCount: true, finishedAt: true },
      }),
      prisma.reviewStatusHistory.findMany({
        where: { reviewId: review.id },
        orderBy: { createdAt: 'asc' },
        select: { previousStatus: true, newStatus: true, reason: true },
      }),
      prisma.reviewSource.findUnique({
        where: { reviewId: review.id },
        select: { sourceCode: true },
      }),
    ]);

    expect(persistedReview).toMatchObject({
      status: ReviewStatus.CANCELLED,
      attemptCount: 0,
    });
    expect(persistedReview?.finishedAt).toBeInstanceOf(Date);
    expect(history).toEqual([
      {
        previousStatus: null,
        newStatus: ReviewStatus.PENDING,
        reason: 'Review submitted',
      },
      {
        previousStatus: ReviewStatus.PENDING,
        newStatus: ReviewStatus.CANCELLED,
        reason: null,
      },
    ]);
    expect(source?.sourceCode).toBe(sourceCode);
  });

  it('cancels a processing review and rejects a late worker completion', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id);
    await transitionReviewStatus({
      reviewId: review.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    const workerState = await findReviewLifecycleState(review.id);

    if (!workerState) {
      throw new Error('Review lifecycle state was not found before cancellation');
    }

    const response = await cancelRequest(review.id, authorization(owner));
    const lateCompletion = await transitionReviewRecord({
      reviewId: review.id,
      expectedStatus: ReviewStatus.PROCESSING,
      expectedAttemptCount: workerState.attemptCount,
      newStatus: ReviewStatus.COMPLETED,
      summary: 'Late worker result',
      transitionedAt: new Date(),
    });

    expect(response.status).toBe(200);
    expect(lateCompletion).toBe('stale');

    const [persistedReview, history] = await Promise.all([
      prisma.review.findUnique({
        where: { id: review.id },
        select: { status: true },
      }),
      prisma.reviewStatusHistory.findMany({
        where: { reviewId: review.id },
        orderBy: { createdAt: 'asc' },
        select: { previousStatus: true, newStatus: true },
      }),
    ]);

    expect(persistedReview?.status).toBe(ReviewStatus.CANCELLED);
    expect(history).toEqual([
      { previousStatus: null, newStatus: ReviewStatus.PENDING },
      { previousStatus: ReviewStatus.PENDING, newStatus: ReviewStatus.PROCESSING },
      { previousStatus: ReviewStatus.PROCESSING, newStatus: ReviewStatus.CANCELLED },
    ]);
  });

  it('rejects cancellation from COMPLETED, FAILED, and CANCELLED', async () => {
    const owner = await createUser();
    const completed = await createUserReview(owner.id);
    const failed = await createUserReview(owner.id);
    const cancelled = await createUserReview(owner.id);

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
      reviewId: failed.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    await transitionReviewStatus({
      reviewId: failed.id,
      newStatus: ReviewStatus.FAILED,
      failureReason: FailureReason.TIMEOUT,
    });

    const firstCancellation = await cancelRequest(cancelled.id, authorization(owner));
    expect(firstCancellation.status).toBe(200);

    const responses = await Promise.all(
      [completed.id, failed.id, cancelled.id].map((reviewId) =>
        cancelRequest(reviewId, authorization(owner)),
      ),
    );

    expect(responses.map((response) => response.status)).toEqual([409, 409, 409]);
  });

  it('hides other owners, validates IDs, and enforces authentication and developer role', async () => {
    const owner = await createUser();
    const otherDeveloper = await createUser();
    const administrator = await createUser(UserRole.ADMINISTRATOR);
    const review = await createUserReview(owner.id);

    const inaccessible = await cancelRequest(review.id, authorization(otherDeveloper));
    const missing = await cancelRequest(randomUUID(), authorization(owner));
    const invalidId = await cancelRequest('not-a-uuid', authorization(owner));
    const unauthenticated = await request(app).post(`/api/reviews/${review.id}/cancel`).send({});
    const invalidToken = await request(app)
      .post(`/api/reviews/${review.id}/cancel`)
      .set('Authorization', 'Bearer invalid.token.value')
      .send({});
    const unauthorizedRole = await cancelRequest(review.id, authorization(administrator));

    expect(inaccessible.status).toBe(404);
    expect(missing.status).toBe(404);
    expect(invalidId.status).toBe(400);
    expect(unauthenticated.status).toBe(401);
    expect(invalidToken.status).toBe(401);
    expect(unauthorizedRole.status).toBe(403);
  });

  it('allows only one concurrent cancellation and records one cancellation history row', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id);
    const token = authorization(owner);

    const responses = await Promise.all([
      cancelRequest(review.id, token),
      cancelRequest(review.id, token),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    await expect(
      prisma.reviewStatusHistory.count({
        where: {
          reviewId: review.id,
          newStatus: ReviewStatus.CANCELLED,
        },
      }),
    ).resolves.toBe(1);
    await expect(
      prisma.review.findUnique({
        where: { id: review.id },
        select: { status: true },
      }),
    ).resolves.toEqual({ status: ReviewStatus.CANCELLED });
  });
});

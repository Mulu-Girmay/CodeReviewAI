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
  ProviderRequestStatus,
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
      name: 'Review Deletion Test',
      email: `review-delete-${randomUUID()}@example.test`,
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

afterEach(async () => {
  const userIds = createdUserIds.splice(0);
  if (userIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
});

describe('DELETE /api/reviews/:reviewId', () => {
  it('deletes only the owned review and applies configured relation behavior', async () => {
    const owner = await createUser();
    const otherUser = await createUser();
    const review = await createUserReview(owner.id, 'const deletionSourceSentinel = true;');
    const otherReview = await createUserReview(otherUser.id, 'const otherOwnerSource = true;');
    const finding = await prisma.finding.create({
      data: {
        reviewId: review.id,
        category: FindingCategory.BUG,
        severity: FindingSeverity.HIGH,
        title: 'Potential issue',
        description: 'A test finding description',
        explanation: 'A test explanation',
        recommendation: 'Review this code path',
      },
    });
    const relatedActivity = await prisma.providerActivity.create({
      data: {
        reviewId: review.id,
        provider: 'test-provider',
        model: 'test-model',
        attemptNumber: 1,
        requestStatus: ProviderRequestStatus.FAILURE,
      },
    });
    const unrelatedActivity = await prisma.providerActivity.create({
      data: {
        provider: 'unrelated-provider',
        model: 'unrelated-model',
        attemptNumber: 1,
        requestStatus: ProviderRequestStatus.SUCCESS,
      },
    });

    const response = await request(app)
      .delete(`/api/reviews/${review.id}`)
      .set('Authorization', authorization(owner))
      .send({});

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Review deleted successfully',
      data: { reviewId: review.id },
    });
    expect(JSON.stringify(response.body)).not.toContain('deletionSourceSentinel');

    const [
      deletedReview,
      deletedSource,
      deletedFinding,
      remainingHistory,
      preservedRelatedActivity,
      preservedUnrelatedActivity,
      untouchedOtherReview,
    ] = await Promise.all([
      prisma.review.findUnique({ where: { id: review.id } }),
      prisma.reviewSource.findUnique({ where: { reviewId: review.id } }),
      prisma.finding.findUnique({ where: { id: finding.id } }),
      prisma.reviewStatusHistory.count({ where: { reviewId: review.id } }),
      prisma.providerActivity.findUnique({
        where: { id: relatedActivity.id },
        select: { reviewId: true },
      }),
      prisma.providerActivity.findUnique({
        where: { id: unrelatedActivity.id },
        select: { reviewId: true },
      }),
      prisma.review.findUnique({
        where: { id: otherReview.id },
        select: { id: true },
      }),
    ]);

    expect(deletedReview).toBeNull();
    expect(deletedSource).toBeNull();
    expect(deletedFinding).toBeNull();
    expect(remainingHistory).toBe(0);
    expect(preservedRelatedActivity).toEqual({ reviewId: null });
    expect(preservedUnrelatedActivity).toEqual({ reviewId: null });
    expect(untouchedOtherReview).toEqual({ id: otherReview.id });
  });

  it('does not recreate a deleted review through a racing or stale worker transition', async () => {
    const owner = await createUser();
    const review = await createUserReview(owner.id);
    await transitionReviewStatus({
      reviewId: review.id,
      newStatus: ReviewStatus.PROCESSING,
    });
    const workerState = await findReviewLifecycleState(review.id);

    if (!workerState) {
      throw new Error('Review lifecycle state was not found before deletion');
    }

    const [deleteResponse, concurrentWorkerResult] = await Promise.all([
      request(app)
        .delete(`/api/reviews/${review.id}`)
        .set('Authorization', authorization(owner))
        .send({}),
      transitionReviewRecord({
        reviewId: review.id,
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: workerState.attemptCount,
        newStatus: ReviewStatus.COMPLETED,
        summary: 'Concurrent worker result',
        transitionedAt: new Date(),
      }),
    ]);

    expect(deleteResponse.status).toBe(200);
    expect(['updated', 'stale']).toContain(concurrentWorkerResult);

    await expect(
      transitionReviewRecord({
        reviewId: review.id,
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: workerState.attemptCount,
        newStatus: ReviewStatus.COMPLETED,
        summary: 'Late worker result',
        transitionedAt: new Date(),
      }),
    ).resolves.toBe('stale');

    await expect(
      prisma.finding.create({
        data: {
          reviewId: review.id,
          category: FindingCategory.BUG,
          severity: FindingSeverity.HIGH,
          title: 'Late finding',
          description: 'A late worker finding',
          explanation: 'The review was already deleted',
          recommendation: 'No action',
        },
      }),
    ).rejects.toThrow();

    const [deletedReview, source, findings, history] = await Promise.all([
      prisma.review.findUnique({ where: { id: review.id } }),
      prisma.reviewSource.findUnique({ where: { reviewId: review.id } }),
      prisma.finding.count({ where: { reviewId: review.id } }),
      prisma.reviewStatusHistory.count({ where: { reviewId: review.id } }),
    ]);

    expect(deletedReview).toBeNull();
    expect(source).toBeNull();
    expect(findings).toBe(0);
    expect(history).toBe(0);
  });

  it('returns 404 for missing or non-owned reviews and enforces authentication and role', async () => {
    const owner = await createUser();
    const otherUser = await createUser();
    const administrator = await createUser(UserRole.ADMINISTRATOR);
    const review = await createUserReview(owner.id);

    const inaccessible = await request(app)
      .delete(`/api/reviews/${review.id}`)
      .set('Authorization', authorization(otherUser))
      .send({});
    const missing = await request(app)
      .delete(`/api/reviews/${randomUUID()}`)
      .set('Authorization', authorization(owner))
      .send({});
    const invalidId = await request(app)
      .delete('/api/reviews/not-a-uuid')
      .set('Authorization', authorization(owner))
      .send({});
    const unauthenticated = await request(app).delete(`/api/reviews/${review.id}`).send({});
    const invalidToken = await request(app)
      .delete(`/api/reviews/${review.id}`)
      .set('Authorization', 'Bearer invalid.token.value')
      .send({});
    const unauthorizedRole = await request(app)
      .delete(`/api/reviews/${review.id}`)
      .set('Authorization', authorization(administrator))
      .send({});

    expect(inaccessible.status).toBe(404);
    expect(missing.status).toBe(404);
    expect(invalidId.status).toBe(400);
    expect(unauthenticated.status).toBe(401);
    expect(invalidToken.status).toBe(401);
    expect(unauthorizedRole.status).toBe(403);
    await expect(prisma.review.findUnique({ where: { id: review.id } })).resolves.not.toBeNull();
  });
});

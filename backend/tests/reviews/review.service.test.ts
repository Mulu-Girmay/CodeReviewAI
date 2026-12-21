import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { AppError } from '../../src/common/errors/app-error.js';
import {
  FailureReason,
  InputType,
  ProgrammingLanguage,
  ReviewStatus,
} from '../../src/generated/prisma/enums.js';
import { claimReview } from '../../src/modules/reviews/review.service.js';
const {
  createReviewRecordMock,
  createReusedReviewRecordMock,
  countRecentNonReusedReviewsMock,
  deleteReviewForUserMock,
  findReviewForUserMock,
  findReviewLifecycleStateMock,
  findReviewLifecycleStateForUserMock,
  findReusableReviewForUserMock,
  listReviewsForUserMock,
  transitionReviewRecordMock,
  enqueueReviewJobMock,
} = vi.hoisted(() => ({
  createReviewRecordMock: vi.fn(),
  createReusedReviewRecordMock: vi.fn(),
  countRecentNonReusedReviewsMock: vi.fn(),
  deleteReviewForUserMock: vi.fn(),
  findReviewForUserMock: vi.fn(),
  findReviewLifecycleStateMock: vi.fn(),
  findReviewLifecycleStateForUserMock: vi.fn(),
  findReusableReviewForUserMock: vi.fn(),
  listReviewsForUserMock: vi.fn(),
  transitionReviewRecordMock: vi.fn(),
  enqueueReviewJobMock: vi.fn(),
}));
vi.mock('../../src/modules/reviews/review.repository.js', () => ({
  createReviewRecord: createReviewRecordMock,
  createReusedReviewRecord: createReusedReviewRecordMock,
  countRecentNonReusedReviews: countRecentNonReusedReviewsMock,
  deleteReviewForUser: deleteReviewForUserMock,
  findReviewForUser: findReviewForUserMock,
  findReviewLifecycleState: findReviewLifecycleStateMock,
  findReviewLifecycleStateForUser: findReviewLifecycleStateForUserMock,
  findReusableReviewForUser: findReusableReviewForUserMock,
  listReviewsForUser: listReviewsForUserMock,
  transitionReviewRecord: transitionReviewRecordMock,
  REUSED_REVIEW_REASON: 'Reused earlier result',
}));
vi.mock('../../src/modules/reviews/review.queue.js', () => ({
  enqueueReviewJob: enqueueReviewJobMock,
}));

import type { TransitionReviewStatusInput } from '../../src/modules/reviews/review.service.js';
import {
  createReview,
  cancelReview,
  deleteReview,
  getReview,
  listReviews,
  retryReview,
  transitionReviewStatus,
} from '../../src/modules/reviews/review.service.js';

describe('createReview', () => {
  const user = { id: 'developer-123', role: 'DEVELOPER' as const };
  const input = {
    inputType: InputType.PASTE,
    programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
    explanationLevel: 'standard',
    sourceCode: 'const first = 1;\r\nconst second = 2;\n',
  };
  const createdReview = {
    id: 'review-123',
    userId: user.id,
    status: 'PENDING',
  };
  const allowedTransitions: Array<{ from: ReviewStatus; to: ReviewStatus }> = [
    { from: ReviewStatus.PENDING, to: ReviewStatus.PROCESSING },
    { from: ReviewStatus.PENDING, to: ReviewStatus.CANCELLED },
    { from: ReviewStatus.PROCESSING, to: ReviewStatus.COMPLETED },
    { from: ReviewStatus.PROCESSING, to: ReviewStatus.FAILED },
    { from: ReviewStatus.PROCESSING, to: ReviewStatus.CANCELLED },
    { from: ReviewStatus.PROCESSING, to: ReviewStatus.PENDING },
    { from: ReviewStatus.FAILED, to: ReviewStatus.PENDING },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    createReviewRecordMock.mockResolvedValue(createdReview);
    createReusedReviewRecordMock.mockResolvedValue({ ...createdReview, status: 'COMPLETED' });
    findReusableReviewForUserMock.mockResolvedValue(null);
    countRecentNonReusedReviewsMock.mockResolvedValue(0);
    findReviewLifecycleStateMock.mockResolvedValue({
      status: ReviewStatus.PENDING,
      attemptCount: 0,
    });
    findReviewLifecycleStateForUserMock.mockResolvedValue({
      status: ReviewStatus.PENDING,
      attemptCount: 0,
    });
    transitionReviewRecordMock.mockResolvedValue('updated');
    listReviewsForUserMock.mockResolvedValue({ reviews: [], total: 0 });
    findReviewForUserMock.mockResolvedValue(null);
    enqueueReviewJobMock.mockResolvedValue(undefined);
  });

  it('persists the review before enqueueing its background job', async () => {
    const startedAt = Date.now();

    await expect(createReview(user, input)).resolves.toBe(createdReview);

    // Verify PostgreSQL persistence data.
    const record = createReviewRecordMock.mock.calls[0][0];

    expect(record.userId).toBe(user.id);
    expect(record.contentHash).toBe(
      createHash('sha256').update(input.sourceCode, 'utf8').digest('hex'),
    );
    expect(record.lineCount).toBe(3);
    expect(record.expiresAt.getTime()).toBeGreaterThanOrEqual(startedAt + 30 * 24 * 60 * 60 * 1000);
    expect(record.sourceCode).toBe(input.sourceCode);

    // Verify that the queue receives the created review ID.
    expect(enqueueReviewJobMock).toHaveBeenCalledOnce();
    expect(enqueueReviewJobMock).toHaveBeenCalledWith(createdReview.id);

    // Verify database creation happens before job enqueueing.
    expect(createReviewRecordMock.mock.invocationCallOrder[0]).toBeLessThan(
      enqueueReviewJobMock.mock.invocationCallOrder[0],
    );
  });
  it('propagates queue errors when job enqueueing fails', async () => {
    const queueError = new Error('Redis unavailable');

    enqueueReviewJobMock.mockRejectedValueOnce(queueError);

    await expect(createReview(user, input)).rejects.toThrow(queueError);

    expect(createReviewRecordMock).toHaveBeenCalledOnce();
    expect(enqueueReviewJobMock).toHaveBeenCalledWith(createdReview.id);
  });
  it('reuses an earlier completed result for the same user, content, language, and prompt version', async () => {
    const reusable = {
      summary: 'Earlier summary',
      fixedCode: 'const fixed = true;',
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
      findings: [
        {
          category: 'SECURITY',
          severity: 'HIGH',
          title: 'Earlier finding',
          description: 'Earlier description',
          explanation: 'Earlier explanation',
          lineStart: 1,
          lineEnd: 1,
          locationUnverified: false,
          recommendation: 'Earlier recommendation',
          suggestedCode: null,
          guidelineRefs: ['sec-sqli: SQL injection'],
        },
      ],
    };
    const reusedReview = { id: 'review-reused', userId: user.id, status: 'COMPLETED' };
    findReusableReviewForUserMock.mockResolvedValue(reusable);
    createReusedReviewRecordMock.mockResolvedValue(reusedReview);

    await expect(createReview(user, input)).resolves.toBe(reusedReview);

    // The reuse lookup is scoped to the submitting user and the current prompt version.
    expect(findReusableReviewForUserMock).toHaveBeenCalledWith({
      userId: user.id,
      contentHash: createHash('sha256').update(input.sourceCode, 'utf8').digest('hex'),
      programmingLanguage: input.programmingLanguage,
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
    });

    // The copied result is persisted as COMPLETED without a queue job or AI call.
    expect(createReusedReviewRecordMock).toHaveBeenCalledWith({
      ...input,
      userId: user.id,
      contentHash: createHash('sha256').update(input.sourceCode, 'utf8').digest('hex'),
      lineCount: 3,
      expiresAt: expect.any(Date),
      reuse: reusable,
    });
    expect(createReviewRecordMock).not.toHaveBeenCalled();
    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('falls back to a fresh review when no reusable result exists', async () => {
    findReusableReviewForUserMock.mockResolvedValue(null);

    await expect(createReview(user, input)).resolves.toBe(createdReview);

    expect(createReusedReviewRecordMock).not.toHaveBeenCalled();
    expect(createReviewRecordMock).toHaveBeenCalledOnce();
    expect(enqueueReviewJobMock).toHaveBeenCalledWith(createdReview.id);
  });

  it('rejects a new review once the rolling 24-hour quota is exhausted', async () => {
    countRecentNonReusedReviewsMock.mockResolvedValue(20);

    await expect(createReview(user, input)).rejects.toMatchObject({
      statusCode: 429,
    });

    expect(countRecentNonReusedReviewsMock).toHaveBeenCalledWith(user.id, expect.any(Date));
    expect(createReviewRecordMock).not.toHaveBeenCalled();
    expect(createReusedReviewRecordMock).not.toHaveBeenCalled();
    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('still serves cached submissions after the daily quota is exhausted', async () => {
    const reusedReview = { id: 'review-reused', status: 'COMPLETED' };
    findReusableReviewForUserMock.mockResolvedValue({
      summary: 'Earlier summary',
      fixedCode: null,
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
      findings: [],
    });
    countRecentNonReusedReviewsMock.mockResolvedValue(20);
    createReusedReviewRecordMock.mockResolvedValue(reusedReview);

    await expect(createReview(user, input)).resolves.toBe(reusedReview);

    expect(countRecentNonReusedReviewsMock).not.toHaveBeenCalled();
    expect(createReusedReviewRecordMock).toHaveBeenCalledOnce();
    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('does not reuse a cached result when the explanation level differs', async () => {
    const beginnerInput = {
      ...input,
      explanationLevel: 'beginner' as const,
    };

    await expect(createReview(user, beginnerInput)).resolves.toBe(createdReview);

    expect(findReusableReviewForUserMock).toHaveBeenCalledWith(
      expect.objectContaining({ explanationLevel: 'beginner' }),
    );
    expect(createReusedReviewRecordMock).not.toHaveBeenCalled();
    expect(createReviewRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({ explanationLevel: 'beginner' }),
    );
    expect(enqueueReviewJobMock).toHaveBeenCalledWith(createdReview.id);
  });

  it('rejects users who are not developers', async () => {
    await expect(
      createReview({ id: 'admin-123', role: 'ADMINISTRATOR' }, input),
    ).rejects.toBeInstanceOf(AppError);

    expect(createReviewRecordMock).not.toHaveBeenCalled();
  });

  it('starts processing using the observed status and attempt count', async () => {
    await expect(
      transitionReviewStatus({
        reviewId: 'review-123',
        newStatus: ReviewStatus.PROCESSING,
      }),
    ).resolves.toEqual({
      reviewId: 'review-123',
      status: ReviewStatus.PROCESSING,
    });

    expect(transitionReviewRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PENDING,
        expectedAttemptCount: 0,
        newStatus: ReviewStatus.PROCESSING,
        transitionedAt: expect.any(Date),
      }),
    );
  });

  it.each([ReviewStatus.PENDING, ReviewStatus.PROCESSING])(
    'cancels an owned review from %s through the shared transition service',
    async (status) => {
      findReviewLifecycleStateForUserMock.mockResolvedValue({
        status,
        attemptCount: 2,
      });

      await expect(cancelReview('developer-123', 'review-123')).resolves.toEqual({
        reviewId: 'review-123',
        status: ReviewStatus.CANCELLED,
      });

      expect(findReviewLifecycleStateForUserMock).toHaveBeenCalledWith(
        'review-123',
        'developer-123',
      );
      expect(findReviewLifecycleStateMock).not.toHaveBeenCalled();
      expect(transitionReviewRecordMock).toHaveBeenCalledWith(
        expect.objectContaining({
          reviewId: 'review-123',
          userId: 'developer-123',
          expectedStatus: status,
          expectedAttemptCount: 2,
          newStatus: ReviewStatus.CANCELLED,
          transitionedAt: expect.any(Date),
        }),
      );
    },
  );

  it.each([ReviewStatus.COMPLETED, ReviewStatus.FAILED, ReviewStatus.CANCELLED])(
    'rejects cancellation from terminal status %s',
    async (status) => {
      findReviewLifecycleStateForUserMock.mockResolvedValue({
        status,
        attemptCount: 1,
      });

      await expect(cancelReview('developer-123', 'review-123')).rejects.toMatchObject({
        statusCode: 409,
      });

      expect(transitionReviewRecordMock).not.toHaveBeenCalled();
    },
  );

  it('returns not found when the cancellation target is not owned by the user', async () => {
    findReviewLifecycleStateForUserMock.mockResolvedValue(null);

    await expect(cancelReview('another-developer', 'review-123')).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('retries an owned failed review through the shared transition service', async () => {
    findReviewLifecycleStateForUserMock.mockResolvedValue({
      status: ReviewStatus.FAILED,
      attemptCount: 3,
    });

    await expect(retryReview('developer-123', 'review-123')).resolves.toEqual({
      reviewId: 'review-123',
      status: ReviewStatus.PENDING,
    });

    expect(findReviewLifecycleStateForUserMock).toHaveBeenCalledWith('review-123', 'developer-123');
    expect(transitionReviewRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewId: 'review-123',
        userId: 'developer-123',
        expectedStatus: ReviewStatus.FAILED,
        expectedAttemptCount: 3,
        newStatus: ReviewStatus.PENDING,
        transitionedAt: expect.any(Date),
      }),
    );
    expect(enqueueReviewJobMock).toHaveBeenCalledWith('review-123');
  });

  it.each([
    ReviewStatus.PENDING,
    ReviewStatus.PROCESSING,
    ReviewStatus.COMPLETED,
    ReviewStatus.CANCELLED,
  ])('rejects retry from %s', async (status) => {
    findReviewLifecycleStateForUserMock.mockResolvedValue({
      status,
      attemptCount: 1,
    });

    await expect(retryReview('developer-123', 'review-123')).rejects.toMatchObject({
      statusCode: 409,
    });

    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('returns not found when the retry target is not owned by the user', async () => {
    findReviewLifecycleStateForUserMock.mockResolvedValue(null);

    await expect(retryReview('another-developer', 'review-123')).rejects.toMatchObject({
      statusCode: 404,
    });

    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it.each([ReviewStatus.COMPLETED, ReviewStatus.CANCELLED])(
    'keeps terminal %s reviews immutable',
    async (status) => {
      findReviewLifecycleStateMock.mockResolvedValue({
        status,
        attemptCount: 1,
      });

      await expect(
        transitionReviewStatus({
          reviewId: 'review-123',
          newStatus: ReviewStatus.PROCESSING,
        }),
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(transitionReviewRecordMock).not.toHaveBeenCalled();
    },
  );

  it.each(allowedTransitions)('allows $from -> $to', async ({ from, to }) => {
    findReviewLifecycleStateMock.mockResolvedValue({
      status: from,
      attemptCount: 1,
    });

    const transitionInput =
      to === ReviewStatus.COMPLETED
        ? {
            reviewId: 'review-123',
            newStatus: ReviewStatus.COMPLETED,
            summary: 'Review complete',
          }
        : to === ReviewStatus.FAILED
          ? {
              reviewId: 'review-123',
              newStatus: ReviewStatus.FAILED,
              failureReason: FailureReason.TIMEOUT,
              failureMessage: 'Provider timed out',
            }
          : {
              reviewId: 'review-123',
              newStatus: to,
            };

    await expect(transitionReviewStatus(transitionInput)).resolves.toEqual({
      reviewId: 'review-123',
      status: to,
    });
  });

  it.each([
    {
      description: 'missing',
      input: {
        reviewId: 'review-123',
        newStatus: ReviewStatus.FAILED,
      },
    },
    {
      description: 'invalid',
      input: {
        reviewId: 'review-123',
        newStatus: ReviewStatus.FAILED,
        failureReason: 'NOT_A_FAILURE_REASON',
      },
    },
  ])('rejects a $description failure reason before querying the database', async ({ input }) => {
    await expect(
      transitionReviewStatus(input as unknown as TransitionReviewStatusInput),
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(findReviewLifecycleStateMock).not.toHaveBeenCalled();
    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('rejects a missing completion summary before querying the database', async () => {
    const input = {
      reviewId: 'review-123',
      newStatus: ReviewStatus.COMPLETED,
    } as unknown as TransitionReviewStatusInput;

    await expect(transitionReviewStatus(input)).rejects.toMatchObject({ statusCode: 400 });

    expect(findReviewLifecycleStateMock).not.toHaveBeenCalled();
    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('returns not found when the review does not exist', async () => {
    findReviewLifecycleStateMock.mockResolvedValue(null);

    await expect(
      transitionReviewStatus({
        reviewId: 'missing-review',
        newStatus: ReviewStatus.CANCELLED,
      }),
    ).rejects.toMatchObject({ statusCode: 404 });

    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('rejects a stale transition if the conditional update did not match', async () => {
    transitionReviewRecordMock.mockResolvedValue('stale');

    await expect(
      transitionReviewStatus({
        reviewId: 'review-123',
        newStatus: ReviewStatus.PROCESSING,
      }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('rejects a timeout requeue when the review already used its retry', async () => {
    findReviewLifecycleStateMock.mockResolvedValue({
      status: ReviewStatus.PROCESSING,
      attemptCount: 2,
    });
    transitionReviewRecordMock.mockResolvedValue('timeout-retry-used');

    await expect(
      transitionReviewStatus({
        reviewId: 'review-123',
        newStatus: ReviewStatus.PENDING,
      }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('lists the authenticated user reviews with pagination metadata', async () => {
    const reviews = [{ id: 'review-123', status: ReviewStatus.PENDING }];
    const query = {
      page: 2,
      limit: 10,
      status: ReviewStatus.PENDING,
    };
    listReviewsForUserMock.mockResolvedValue({ reviews, total: 21 });

    await expect(listReviews('developer-123', query)).resolves.toEqual({
      reviews,
      pagination: {
        page: 2,
        limit: 10,
        total: 21,
        totalPages: 3,
      },
    });

    expect(listReviewsForUserMock).toHaveBeenCalledWith('developer-123', query);
  });

  it('returns zero total pages for an empty list', async () => {
    await expect(
      listReviews('developer-123', {
        page: 1,
        limit: 10,
      }),
    ).resolves.toEqual({
      reviews: [],
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });
  });

  it('retrieves a review with the authenticated owner ID', async () => {
    const review = { id: 'review-123', findings: [] };
    findReviewForUserMock.mockResolvedValue(review);

    await expect(getReview('developer-123', 'review-123')).resolves.toBe(review);
    expect(findReviewForUserMock).toHaveBeenCalledWith('review-123', 'developer-123');
  });

  it('returns not found for a missing or non-owned review', async () => {
    findReviewForUserMock.mockResolvedValue(null);

    await expect(getReview('developer-123', 'review-123')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('deletes only the authenticated owner review', async () => {
    deleteReviewForUserMock.mockResolvedValue({ count: 1 });

    await expect(deleteReview('developer-123', 'review-123')).resolves.toEqual({
      reviewId: 'review-123',
    });

    expect(deleteReviewForUserMock).toHaveBeenCalledWith('review-123', 'developer-123');
  });

  it('returns not found when the owned review delete matched no row', async () => {
    deleteReviewForUserMock.mockResolvedValue({ count: 0 });

    await expect(deleteReview('developer-123', 'review-123')).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});

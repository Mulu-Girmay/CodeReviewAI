import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InputType, ProgrammingLanguage, ReviewStatus } from '../../src/generated/prisma/enums.js';

const {
  prismaReviewCountMock,
  prismaReviewDeleteManyMock,
  prismaReviewFindFirstMock,
  prismaReviewFindManyMock,
  prismaReviewFindUniqueMock,
  prismaTransactionMock,
  transactionClientMock,
} = vi.hoisted(() => {
  const transactionClientMock = {
    review: { create: vi.fn(), updateMany: vi.fn() },
    reviewSource: { create: vi.fn() },
    reviewStatusHistory: { create: vi.fn(), findFirst: vi.fn() },
  };

  return {
    prismaReviewCountMock: vi.fn(),
    prismaReviewDeleteManyMock: vi.fn(),
    prismaReviewFindFirstMock: vi.fn(),
    prismaReviewFindManyMock: vi.fn(),
    prismaReviewFindUniqueMock: vi.fn(),
    prismaTransactionMock: vi.fn(),
    transactionClientMock,
  };
});

vi.mock('../../src/infrastructure/database/db.js', () => ({
  prisma: {
    $transaction: prismaTransactionMock,
    review: {
      count: prismaReviewCountMock,
      deleteMany: prismaReviewDeleteManyMock,
      findFirst: prismaReviewFindFirstMock,
      findMany: prismaReviewFindManyMock,
      findUnique: prismaReviewFindUniqueMock,
    },
  },
}));

import {
  createReviewRecord,
  deleteReviewForUser,
  findReviewForUser,
  findReviewLifecycleState,
  findReviewLifecycleStateForUser,
  listReviewsForUser,
  transitionReviewRecord,
} from '../../src/modules/reviews/review.repository.js';

describe('createReviewRecord', () => {
  const input = {
    userId: 'developer-123',
    inputType: InputType.FILE_UPLOAD,
    programmingLanguage: ProgrammingLanguage.PYTHON,
    fileName: 'main.py',
    sourceCode: 'print("hello")',
    contentHash: 'a'.repeat(64),
    lineCount: 1,
    expiresAt: new Date('2026-12-28T00:00:00.000Z'),
  };
  const review = { id: 'review-123', status: ReviewStatus.PENDING };

  beforeEach(() => {
    vi.clearAllMocks();
    transactionClientMock.review.create.mockResolvedValue(review);
    transactionClientMock.review.updateMany.mockResolvedValue({ count: 1 });
    transactionClientMock.reviewSource.create.mockResolvedValue({});
    transactionClientMock.reviewStatusHistory.create.mockResolvedValue({});
    transactionClientMock.reviewStatusHistory.findFirst.mockResolvedValue(null);
    prismaTransactionMock.mockImplementation(
      (operation: (tx: typeof transactionClientMock) => Promise<unknown>) =>
        operation(transactionClientMock),
    );
  });

  it('creates the review, source, and initial status in one transaction', async () => {
    await expect(createReviewRecord(input)).resolves.toBe(review);

    expect(prismaTransactionMock).toHaveBeenCalledOnce();
    expect(transactionClientMock.review.create).toHaveBeenCalledWith({
      data: {
        userId: input.userId,
        inputType: InputType.FILE_UPLOAD,
        fileName: input.fileName,
        programmingLanguage: ProgrammingLanguage.PYTHON,
        status: ReviewStatus.PENDING,
        contentHash: input.contentHash,
        lineCount: input.lineCount,
        expiresAt: input.expiresAt,
      },
    });
    expect(transactionClientMock.reviewSource.create).toHaveBeenCalledWith({
      data: {
        reviewId: review.id,
        sourceCode: input.sourceCode,
      },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: review.id,
        previousStatus: null,
        newStatus: ReviewStatus.PENDING,
        reason: 'Review submitted',
      },
    });
  });

  it('propagates a failure so the transaction can roll back', async () => {
    const databaseError = new Error('Status history insert failed');
    transactionClientMock.reviewStatusHistory.create.mockRejectedValue(databaseError);

    await expect(createReviewRecord(input)).rejects.toBe(databaseError);
    expect(prismaTransactionMock).toHaveBeenCalledOnce();
  });

  it('loads only the status and attempt count for lifecycle validation', async () => {
    const state = { status: ReviewStatus.PROCESSING, attemptCount: 1 };
    prismaReviewFindUniqueMock.mockResolvedValue(state);

    await expect(findReviewLifecycleState('review-123')).resolves.toBe(state);

    expect(prismaReviewFindUniqueMock).toHaveBeenCalledWith({
      where: { id: 'review-123' },
      select: { status: true, attemptCount: true },
    });
  });

  it('loads lifecycle state using both review ID and owner ID', async () => {
    const state = { status: ReviewStatus.PROCESSING, attemptCount: 1 };
    prismaReviewFindFirstMock.mockResolvedValue(state);

    await expect(findReviewLifecycleStateForUser('review-123', 'developer-123')).resolves.toBe(
      state,
    );

    expect(prismaReviewFindFirstMock).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        userId: 'developer-123',
      },
      select: {
        status: true,
        attemptCount: true,
      },
    });
  });

  it('lists only the authenticated user reviews with pagination and optional status', async () => {
    const reviews = [{ id: 'review-123', status: ReviewStatus.PENDING }];
    prismaReviewFindManyMock.mockResolvedValue(reviews);
    prismaReviewCountMock.mockResolvedValue(1);

    await expect(
      listReviewsForUser('developer-123', {
        page: 2,
        limit: 10,
        status: ReviewStatus.PENDING,
      }),
    ).resolves.toEqual({ reviews, total: 1 });

    const expectedWhere = {
      userId: 'developer-123',
      status: ReviewStatus.PENDING,
    };
    expect(prismaReviewFindManyMock).toHaveBeenCalledWith({
      where: expectedWhere,
      skip: 10,
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        inputType: true,
        fileName: true,
        programmingLanguage: true,
        status: true,
        lineCount: true,
        summary: true,
        startedAt: true,
        finishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    expect(prismaReviewCountMock).toHaveBeenCalledWith({ where: expectedWhere });
  });

  it('retrieves review details and source using both review ID and owner ID', async () => {
    const review = { id: 'review-123', findings: [] };
    prismaReviewFindFirstMock.mockResolvedValue(review);

    await expect(findReviewForUser('review-123', 'developer-123')).resolves.toBe(review);

    expect(prismaReviewFindFirstMock).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        userId: 'developer-123',
      },
      select: {
        id: true,
        inputType: true,
        fileName: true,
        programmingLanguage: true,
        status: true,
        lineCount: true,
        attemptCount: true,
        summary: true,
        fixedCode: true,
        provider: true,
        model: true,
        failureReason: true,
        failureMessage: true,
        startedAt: true,
        finishedAt: true,
        expiresAt: true,
        createdAt: true,
        updatedAt: true,
        source: {
          select: {
            sourceCode: true,
          },
        },
        findings: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            category: true,
            severity: true,
            title: true,
            description: true,
            explanation: true,
            lineStart: true,
            lineEnd: true,
            locationUnverified: true,
            recommendation: true,
            suggestedCode: true,
            guidelineRefs: true,
            createdAt: true,
          },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            previousStatus: true,
            newStatus: true,
            reason: true,
            createdAt: true,
          },
        },
      },
    });
  });

  it('conditionally updates status and writes history in the same transaction', async () => {
    const transitionedAt = new Date('2026-11-28T12:00:00.000Z');

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 1,
        newStatus: ReviewStatus.COMPLETED,
        summary: 'Review summary',
        transitionedAt,
      }),
    ).resolves.toBe('updated');

    expect(prismaTransactionMock).toHaveBeenCalledOnce();
    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        status: ReviewStatus.PROCESSING,
        attemptCount: 1,
      },
      data: {
        status: ReviewStatus.COMPLETED,
        finishedAt: transitionedAt,
        failureReason: null,
        failureMessage: null,
        summary: 'Review summary',
      },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.COMPLETED,
        reason: null,
      },
    });
  });

  it('sets the processing start time and increments the attempt count', async () => {
    const transitionedAt = new Date('2026-11-28T12:00:00.000Z');

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PENDING,
        expectedAttemptCount: 0,
        newStatus: ReviewStatus.PROCESSING,
        transitionedAt,
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        status: ReviewStatus.PENDING,
        attemptCount: 0,
      },
      data: {
        status: ReviewStatus.PROCESSING,
        finishedAt: null,
        failureReason: null,
        failureMessage: null,
        startedAt: transitionedAt,
        attemptCount: { increment: 1 },
      },
    });
  });

  it('includes the owner in a cancellation conditional update', async () => {
    const transitionedAt = new Date('2026-11-28T12:00:00.000Z');

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        userId: 'developer-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 2,
        newStatus: ReviewStatus.CANCELLED,
        transitionedAt,
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        userId: 'developer-123',
        status: ReviewStatus.PROCESSING,
        attemptCount: 2,
      },
      data: {
        status: ReviewStatus.CANCELLED,
        finishedAt: transitionedAt,
        failureReason: null,
        failureMessage: null,
      },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.CANCELLED,
        reason: null,
      },
    });
  });

  it('records a timeout requeue marker and checks prior history', async () => {
    const transitionedAt = new Date('2026-11-28T12:00:00.000Z');

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 1,
        newStatus: ReviewStatus.PENDING,
        transitionedAt,
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.reviewStatusHistory.findFirst).toHaveBeenCalledWith({
      where: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.PENDING,
        reason: 'TIMEOUT_RETRY',
      },
      select: { id: true },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.PENDING,
        reason: 'TIMEOUT_RETRY',
      },
    });
    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        status: ReviewStatus.PROCESSING,
        attemptCount: 1,
      },
      data: {
        status: ReviewStatus.PENDING,
        finishedAt: null,
        failureReason: null,
        failureMessage: null,
        startedAt: null,
      },
    });
  });

  it('records failed status details and clears them when explicitly retried', async () => {
    const transitionedAt = new Date('2026-11-28T12:00:00.000Z');

    await transitionReviewRecord({
      reviewId: 'review-123',
      expectedStatus: ReviewStatus.PROCESSING,
      expectedAttemptCount: 1,
      newStatus: ReviewStatus.FAILED,
      failureReason: 'TIMEOUT',
      failureMessage: 'Provider timed out',
      transitionedAt,
    });

    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        status: ReviewStatus.PROCESSING,
        attemptCount: 1,
      },
      data: {
        status: ReviewStatus.FAILED,
        finishedAt: transitionedAt,
        failureReason: 'TIMEOUT',
        failureMessage: 'Provider timed out',
      },
    });

    transactionClientMock.review.updateMany.mockClear();
    transactionClientMock.reviewStatusHistory.create.mockClear();

    await transitionReviewRecord({
      reviewId: 'review-123',
      userId: 'developer-123',
      expectedStatus: ReviewStatus.FAILED,
      expectedAttemptCount: 1,
      newStatus: ReviewStatus.PENDING,
      transitionedAt,
    });

    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        userId: 'developer-123',
        status: ReviewStatus.FAILED,
        attemptCount: 1,
      },
      data: {
        status: ReviewStatus.PENDING,
        finishedAt: null,
        failureReason: null,
        failureMessage: null,
        startedAt: null,
        summary: null,
        fixedCode: null,
      },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.FAILED,
        newStatus: ReviewStatus.PENDING,
        reason: 'EXPLICIT_RETRY',
      },
    });
  });

  it('rejects a second timeout requeue without updating or writing history', async () => {
    transactionClientMock.reviewStatusHistory.findFirst.mockResolvedValue({ id: 'history-1' });

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 2,
        newStatus: ReviewStatus.PENDING,
        transitionedAt: new Date(),
      }),
    ).resolves.toBe('timeout-retry-used');

    expect(transactionClientMock.review.updateMany).not.toHaveBeenCalled();
    expect(transactionClientMock.reviewStatusHistory.create).not.toHaveBeenCalled();
  });

  it('allows repeated worker retries without hitting the timeout requeue limit', async () => {
    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 2,
        newStatus: ReviewStatus.PENDING,
        isWorkerRetry: true,
        transitionedAt: new Date(),
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.reviewStatusHistory.findFirst).not.toHaveBeenCalled();
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.PENDING,
        reason: 'WORKER_RETRY',
      },
    });
  });

  it('does not insert history if the conditional update loses a race', async () => {
    transactionClientMock.review.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PENDING,
        expectedAttemptCount: 0,
        newStatus: ReviewStatus.PROCESSING,
        transitionedAt: new Date(),
      }),
    ).resolves.toBe('stale');

    expect(transactionClientMock.reviewStatusHistory.create).not.toHaveBeenCalled();
  });

  it('propagates history insertion failures so the status update rolls back', async () => {
    const databaseError = new Error('Status history insert failed');
    transactionClientMock.reviewStatusHistory.create.mockRejectedValue(databaseError);

    await expect(
      transitionReviewRecord({
        reviewId: 'review-123',
        expectedStatus: ReviewStatus.PROCESSING,
        expectedAttemptCount: 1,
        newStatus: ReviewStatus.COMPLETED,
        summary: 'Review summary',
        transitionedAt: new Date(),
      }),
    ).rejects.toBe(databaseError);
    expect(prismaTransactionMock).toHaveBeenCalledOnce();
  });
});

describe('deleteReviewForUser', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deletes only the matching review owned by the authenticated user', async () => {
    prismaReviewDeleteManyMock.mockResolvedValue({ count: 1 });

    await expect(deleteReviewForUser('review-123', 'developer-123')).resolves.toEqual({
      count: 1,
    });

    expect(prismaReviewDeleteManyMock).toHaveBeenCalledWith({
      where: {
        id: 'review-123',
        userId: 'developer-123',
      },
    });
  });
});

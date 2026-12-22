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
    finding: { createMany: vi.fn() },
    providerActivity: { create: vi.fn() },
    usageRecord: { upsert: vi.fn() },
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
  completeReviewRecord,
  countRecentNonReusedReviews,
  createReusedReviewRecord,
  createReviewRecord,
  deleteReviewForUser,
  findReviewForUser,
  findReviewLifecycleState,
  findReviewLifecycleStateForUser,
  findReusableReviewForUser,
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
    explanationLevel: 'standard',
    expiresAt: new Date('2026-12-28T00:00:00.000Z'),
  };
  const review = { id: 'review-123', status: ReviewStatus.PENDING };

  beforeEach(() => {
    vi.clearAllMocks();
    transactionClientMock.review.create.mockResolvedValue(review);
    transactionClientMock.review.updateMany.mockResolvedValue({ count: 1 });
    transactionClientMock.reviewSource.create.mockResolvedValue({});
    transactionClientMock.finding.createMany.mockResolvedValue({ count: 1 });
    transactionClientMock.providerActivity.create.mockResolvedValue({});
    transactionClientMock.usageRecord.upsert.mockResolvedValue({});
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
        explanationLevel: input.explanationLevel,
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

  it('counts only non-reused reviews inside the rolling quota window', async () => {
    prismaReviewCountMock.mockResolvedValue(7);
    const since = new Date('2026-12-21T00:00:00.000Z');

    await expect(countRecentNonReusedReviews('developer-123', since)).resolves.toBe(7);

    expect(prismaReviewCountMock).toHaveBeenCalledWith({
      where: {
        userId: 'developer-123',
        reused: false,
        createdAt: { gte: since },
      },
    });
  });

  it('completes a review while recording provider activity and daily usage with tokens', async () => {
    await expect(
      completeReviewRecord({
        reviewId: 'review-123',
        userId: 'developer-123',
        expectedAttemptCount: 1,
        summary: 'Review summary',
        fixedCode: null,
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        promptVersion: 'code-review-v2-rag',
        findings: [],
        usage: { inputTokens: 210, outputTokens: 64 },
        transitionedAt: new Date('2026-12-21T12:00:00.000Z'),
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.review.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: ReviewStatus.COMPLETED }),
      }),
    );
    expect(transactionClientMock.providerActivity.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        attemptNumber: 1,
        requestStatus: 'SUCCESS',
        inputTokens: 210n,
        outputTokens: 64n,
      },
    });
    expect(transactionClientMock.usageRecord.upsert).toHaveBeenCalledWith({
      where: {
        userId_date: {
          userId: 'developer-123',
          date: expect.any(Date),
        },
      },
      create: {
        userId: 'developer-123',
        date: expect.any(Date),
        reviewCount: 1,
        inputTokens: 210n,
        outputTokens: 64n,
      },
      update: {
        reviewCount: { increment: 1 },
        inputTokens: { increment: 210n },
        outputTokens: { increment: 64n },
      },
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: 'review-123',
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.COMPLETED,
        reason: 'AI review completed',
      },
    });
  });

  it('completes a review without token usage by recording zero-token usage', async () => {
    await expect(
      completeReviewRecord({
        reviewId: 'review-123',
        userId: 'developer-123',
        expectedAttemptCount: 1,
        summary: 'Review summary',
        fixedCode: null,
        provider: 'mock',
        model: 'mock-v1',
        promptVersion: 'code-review-v2-rag',
        findings: [],
        transitionedAt: new Date('2026-12-21T12:00:00.000Z'),
      }),
    ).resolves.toBe('updated');

    expect(transactionClientMock.providerActivity.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        provider: 'mock',
        inputTokens: 0n,
        outputTokens: 0n,
      }),
    });
    expect(transactionClientMock.usageRecord.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          reviewCount: 1,
          inputTokens: 0n,
          outputTokens: 0n,
        }),
      }),
    );
  });

  it('does not record usage when the completion update loses its race', async () => {
    transactionClientMock.review.updateMany.mockResolvedValue({ count: 0 });

    await expect(
      completeReviewRecord({
        reviewId: 'review-123',
        userId: 'developer-123',
        expectedAttemptCount: 1,
        summary: 'Review summary',
        fixedCode: null,
        provider: 'mock',
        model: 'mock-v1',
        promptVersion: 'code-review-v2-rag',
        findings: [],
        transitionedAt: new Date('2026-12-21T12:00:00.000Z'),
      }),
    ).resolves.toBe('stale');

    expect(transactionClientMock.providerActivity.create).not.toHaveBeenCalled();
    expect(transactionClientMock.usageRecord.upsert).not.toHaveBeenCalled();
  });

  it('finds a reusable completed review scoped to the same user and prompt version', async () => {
    prismaReviewFindFirstMock.mockResolvedValue({
      summary: 'Earlier summary',
      fixedCode: 'const fixed = true;',
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
      findings: [],
    });

    await expect(
      findReusableReviewForUser({
        userId: 'developer-123',
        contentHash: input.contentHash,
        programmingLanguage: ProgrammingLanguage.PYTHON,
        promptVersion: 'code-review-v3-explanation-level',
        explanationLevel: 'standard',
      }),
    ).resolves.toEqual({
      summary: 'Earlier summary',
      fixedCode: 'const fixed = true;',
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
      findings: [],
    });

    expect(prismaReviewFindFirstMock).toHaveBeenCalledWith({
      where: {
        userId: 'developer-123',
        contentHash: input.contentHash,
        programmingLanguage: ProgrammingLanguage.PYTHON,
        status: ReviewStatus.COMPLETED,
        promptVersion: 'code-review-v3-explanation-level',
        explanationLevel: 'standard',
        expiresAt: { gt: expect.any(Date) },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        summary: true,
        fixedCode: true,
        provider: true,
        model: true,
        promptVersion: true,
        explanationLevel: true,
        findings: {
          orderBy: { createdAt: 'asc' },
          select: {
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
          },
        },
      },
    });
  });

  it('returns no reusable result when nothing matches or the summary is missing', async () => {
    prismaReviewFindFirstMock.mockResolvedValueOnce(null);
    prismaReviewFindFirstMock.mockResolvedValueOnce({
      summary: null,
      fixedCode: null,
      provider: null,
      model: null,
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
      findings: [],
    });

    const lookup = {
      userId: 'developer-123',
      contentHash: input.contentHash,
      programmingLanguage: ProgrammingLanguage.PYTHON,
      promptVersion: 'code-review-v3-explanation-level',
      explanationLevel: 'standard',
    };

    await expect(findReusableReviewForUser(lookup)).resolves.toBeNull();
    await expect(findReusableReviewForUser(lookup)).resolves.toBeNull();
  });

  it('creates a completed reused review with copied findings and history reason', async () => {
    const reusedReview = { id: 'review-reused', status: ReviewStatus.COMPLETED };
    transactionClientMock.review.create.mockResolvedValue(reusedReview);

    const copiedFinding = {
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
    };

    await expect(
      createReusedReviewRecord({
        ...input,
        reuse: {
          summary: 'Earlier summary',
          fixedCode: 'const fixed = true;',
          provider: 'gemini',
          model: 'gemini-3.8-flash',
          promptVersion: 'code-review-v3-explanation-level',
          explanationLevel: 'standard',
          findings: [copiedFinding],
        },
      }),
    ).resolves.toBe(reusedReview);

    expect(transactionClientMock.review.create).toHaveBeenCalledWith({
      data: {
        userId: input.userId,
        inputType: InputType.FILE_UPLOAD,
        fileName: input.fileName,
        programmingLanguage: ProgrammingLanguage.PYTHON,
        status: ReviewStatus.COMPLETED,
        reused: true,
        contentHash: input.contentHash,
        lineCount: input.lineCount,
        explanationLevel: 'standard',
        summary: 'Earlier summary',
        fixedCode: 'const fixed = true;',
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        promptVersion: 'code-review-v3-explanation-level',
        finishedAt: expect.any(Date),
        expiresAt: input.expiresAt,
      },
    });
    expect(transactionClientMock.reviewSource.create).toHaveBeenCalledWith({
      data: {
        reviewId: reusedReview.id,
        sourceCode: input.sourceCode,
      },
    });
    expect(transactionClientMock.finding.createMany).toHaveBeenCalledWith({
      data: [
        {
          reviewId: reusedReview.id,
          ...copiedFinding,
        },
      ],
    });
    expect(transactionClientMock.reviewStatusHistory.create).toHaveBeenCalledWith({
      data: {
        reviewId: reusedReview.id,
        previousStatus: null,
        newStatus: ReviewStatus.COMPLETED,
        reason: 'Reused earlier result',
      },
    });
  });

  it('loads the status, attempt count, and owner for lifecycle validation', async () => {
    const state = { status: ReviewStatus.PROCESSING, attemptCount: 1, userId: 'developer-123' };
    prismaReviewFindUniqueMock.mockResolvedValue(state);

    await expect(findReviewLifecycleState('review-123')).resolves.toBe(state);

    expect(prismaReviewFindUniqueMock).toHaveBeenCalledWith({
      where: { id: 'review-123' },
      select: { status: true, attemptCount: true, userId: true },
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
        reused: true,
        explanationLevel: true,
        summary: true,
        fixedCode: true,
        provider: true,
        model: true,
        promptVersion: true,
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

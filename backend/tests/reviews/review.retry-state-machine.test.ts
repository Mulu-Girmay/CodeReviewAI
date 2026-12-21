import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReviewStatus } from '../../src/generated/prisma/enums.js';

const reviewState = vi.hoisted(() => ({
  review: {
    id: 'review-retry-1',
    status: 'PENDING' as ReviewStatus,
    attemptCount: 0,
    startedAt: null as Date | null,
    finishedAt: null as Date | null,
    summary: null as string | null,
    provider: null as string | null,
    model: null as string | null,
    promptVersion: null as string | null,
    failureReason: null as string | null,
    failureMessage: null as string | null,
  },
  history: [] as Array<{
    id: string;
    reviewId: string;
    previousStatus: ReviewStatus | null;
    newStatus: ReviewStatus;
    reason: string | null;
  }>,
  findings: [] as Array<Record<string, unknown>>,
}));

const analyzeReviewMock = vi.hoisted(() => vi.fn());

vi.mock('bullmq', () => ({
  Worker: class {
    on() {
      return this;
    }
  },
  Queue: class {
    add = vi.fn();
    getJob = vi.fn();
    close = vi.fn();
  },
}));

vi.mock('../../src/infrastructure/queue/redis.connection.js', () => ({
  redisConnection: {},
  redisProducerConnection: {},
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../../src/modules/reviews/review-ai.service.js', () => ({
  reviewAIService: {
    analyzeReview: analyzeReviewMock,
  },
}));

vi.mock('../../src/infrastructure/database/db.js', () => {
  const tx = {
    reviewStatusHistory: {
      findFirst: vi.fn(async ({ where }: { where: Record<string, unknown> }) => {
        return (
          reviewState.history.find(
            (row) =>
              row.reviewId === where.reviewId &&
              row.previousStatus === where.previousStatus &&
              row.newStatus === where.newStatus &&
              row.reason === where.reason,
          ) ?? null
        );
      }),
      create: vi.fn(
        async ({
          data,
        }: {
          data: {
            reviewId: string;
            previousStatus: ReviewStatus | null;
            newStatus: ReviewStatus;
            reason: string | null;
          };
        }) => {
          const row = { id: `history-${reviewState.history.length + 1}`, ...data };
          reviewState.history.push(row);
          return row;
        },
      ),
    },
    review: {
      updateMany: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string; status: ReviewStatus; attemptCount: number };
          data: Record<string, unknown>;
        }) => {
          if (
            reviewState.review.id !== where.id ||
            reviewState.review.status !== where.status ||
            reviewState.review.attemptCount !== where.attemptCount
          ) {
            return { count: 0 };
          }

          const attemptCountUpdate = data.attemptCount as { increment?: number } | undefined;
          const nextAttemptCount =
            attemptCountUpdate?.increment !== undefined
              ? reviewState.review.attemptCount + attemptCountUpdate.increment
              : reviewState.review.attemptCount;

          reviewState.review = {
            ...reviewState.review,
            ...(data as Partial<typeof reviewState.review>),
            attemptCount: nextAttemptCount,
          };

          return { count: 1 };
        },
      ),
    },
    finding: {
      createMany: vi.fn(async ({ data }: { data: Array<Record<string, unknown>> }) => {
        reviewState.findings.push(...data);
        return { count: data.length };
      }),
    },
    providerActivity: {
      create: vi.fn(async () => ({})),
    },
    usageRecord: {
      upsert: vi.fn(async () => ({})),
    },
  };

  return {
    prisma: {
      $transaction: vi.fn(async (callback: (client: typeof tx) => Promise<unknown>) =>
        callback(tx),
      ),
      review: {
        findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
          if (where.id !== reviewState.review.id) {
            return null;
          }
          return {
            status: reviewState.review.status,
            attemptCount: reviewState.review.attemptCount,
            userId: 'developer-retry',
          };
        }),
      },
      reviewSource: {
        findUnique: vi.fn(async ({ where }: { where: { reviewId: string } }) => {
          if (where.reviewId !== reviewState.review.id) {
            return null;
          }
          return {
            reviewId: reviewState.review.id,
            sourceCode: 'const x = 1;',
            review: {
              programmingLanguage: 'TYPESCRIPT',
            },
          };
        }),
      },
    },
  };
});

import { processReviewJob } from '../../src/modules/reviews/review.worker.js';

describe('Review retry state machine across 3 BullMQ attempts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    reviewState.review = {
      id: 'review-retry-1',
      status: ReviewStatus.PENDING,
      attemptCount: 0,
      startedAt: null,
      finishedAt: null,
      summary: null,
      provider: null,
      model: null,
      promptVersion: null,
      failureReason: null,
      failureMessage: null,
    };
    reviewState.history = [];
    reviewState.findings = [];
  });

  it('fails twice transiently and succeeds on the 3rd BullMQ attempt', async () => {
    analyzeReviewMock
      .mockRejectedValueOnce(new Error('Transient failure 1'))
      .mockRejectedValueOnce(new Error('Transient failure 2'))
      .mockResolvedValueOnce({
        summary: 'Looks clean after retry.',
        findings: [],
        provider: 'gemini',
        model: 'gemini-3.8-flash',
        promptVersion: 'code-review-v3-explanation-level',
        usage: { inputTokens: 0, outputTokens: 0 },
      });

    // Attempt 1 fails -> released back to PENDING
    await expect(
      processReviewJob({
        id: 'review-retry-1',
        data: { reviewId: 'review-retry-1' },
        attemptsMade: 0,
        opts: { attempts: 3 },
      }),
    ).rejects.toThrow('Transient failure 1');
    expect(reviewState.review.status).toBe(ReviewStatus.PENDING);
    expect(reviewState.review.attemptCount).toBe(1);

    // Attempt 2 fails -> still released back to PENDING (not blocked by TIMEOUT_RETRY)
    await expect(
      processReviewJob({
        id: 'review-retry-1',
        data: { reviewId: 'review-retry-1' },
        attemptsMade: 1,
        opts: { attempts: 3 },
      }),
    ).rejects.toThrow('Transient failure 2');
    expect(reviewState.review.status).toBe(ReviewStatus.PENDING);
    expect(reviewState.review.attemptCount).toBe(2);

    // Attempt 3 succeeds -> claimed and COMPLETED
    const result = await processReviewJob({
      id: 'review-retry-1',
      data: { reviewId: 'review-retry-1' },
      attemptsMade: 2,
      opts: { attempts: 3 },
    });

    expect(result).toEqual({
      reviewId: 'review-retry-1',
      status: 'completed',
      findingCount: 0,
      provider: 'gemini',
      model: 'gemini-3.8-flash',
    });
    expect(reviewState.review.status).toBe(ReviewStatus.COMPLETED);
    expect(reviewState.review.attemptCount).toBe(3);
    expect(reviewState.review.provider).toBe('gemini');
    expect(reviewState.review.model).toBe('gemini-3.8-flash');
    expect(
      reviewState.history.map((entry) => [entry.previousStatus, entry.newStatus, entry.reason]),
    ).toEqual([
      [ReviewStatus.PENDING, ReviewStatus.PROCESSING, null],
      [ReviewStatus.PROCESSING, ReviewStatus.PENDING, 'WORKER_RETRY'],
      [ReviewStatus.PENDING, ReviewStatus.PROCESSING, null],
      [ReviewStatus.PROCESSING, ReviewStatus.PENDING, 'WORKER_RETRY'],
      [ReviewStatus.PENDING, ReviewStatus.PROCESSING, null],
      [ReviewStatus.PROCESSING, ReviewStatus.COMPLETED, 'AI review completed'],
    ]);
  });
});

import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';
const {
  claimReviewMock,
  getReviewSourceMock,
  releaseReviewForRetryMock,
  failReviewMock,
  workerConstructorCalls,
  workerProcessors,
  registeredEvents,
  failedHandlers,
} = vi.hoisted(() => ({
  claimReviewMock: vi.fn(),
  getReviewSourceMock: vi.fn(),
  releaseReviewForRetryMock: vi.fn(),
  failReviewMock: vi.fn(),
  workerConstructorCalls: [] as Array<[string, unknown]>,
  workerProcessors: [] as Array<(job: unknown) => Promise<unknown>>,
  registeredEvents: [] as string[],
  failedHandlers: [] as Array<(job: unknown, error: Error) => Promise<void>>,
}));

vi.mock('bullmq', () => ({
  Worker: class {
    constructor(
      queueName: string,
      processor: (job: unknown) => Promise<unknown>,
      options: unknown,
    ) {
      workerConstructorCalls.push([queueName, options]);
      workerProcessors.push(processor);
    }

    on(event: string, callback: (...args: unknown[]) => void) {
      registeredEvents.push(event);
      if (event === 'failed') {
        failedHandlers.push(callback as (job: unknown, error: Error) => Promise<void>);
      }
      return this;
    }
  },

  Queue: class {
    add = vi.fn();
    close = vi.fn();
  },
}));

vi.mock('../../src/infrastructure/queue/redis.connection.js', () => ({
  redisConnection: {},
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock('../../src/modules/reviews/review.service.js', () => ({
  claimReview: claimReviewMock,
  getReviewSource: getReviewSourceMock,
  releaseReviewForRetry: releaseReviewForRetryMock,
  failReview: failReviewMock,
}));

describe('reviewWorker', () => {
  const reviewId = 'review-123';
  let reviewQueueName = '';

  const job = {
    id: reviewId,
    data: { reviewId },
  };

  beforeAll(async () => {
    vi.resetModules();
    const queueModule = await import('../../src/modules/reviews/review.queue.js');
    reviewQueueName = queueModule.REVIEW_QUEUE_NAME;
    await import('../../src/modules/reviews/review.worker.js');
  });

  beforeEach(() => {
    claimReviewMock.mockReset();
    getReviewSourceMock.mockReset();
    releaseReviewForRetryMock.mockReset();
    failReviewMock.mockReset();
  });

  it('should claim a review and retrieve its source code', async () => {
    claimReviewMock.mockResolvedValue(true);

    getReviewSourceMock.mockResolvedValue({
      reviewId,
      sourceCode: 'console.log("Hello");',
    });

    const result = await workerProcessors[0](job);

    expect(result).toEqual({
      reviewId,
      sourceRetrieved: true,
      status: 'ready-for-analysis',
    });

    expect(claimReviewMock).toHaveBeenCalledWith(reviewId);
    expect(getReviewSourceMock).toHaveBeenCalledWith(reviewId);
  });

  it('should skip a review that has already been claimed', async () => {
    claimReviewMock.mockResolvedValue(false);

    const result = await workerProcessors[0](job);

    expect(result).toEqual({
      skipped: true,
      reviewId,
    });

    expect(getReviewSourceMock).not.toHaveBeenCalled();
  });

  it('should propagate errors when source retrieval fails', async () => {
    const error = new Error('Database connection failed');

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockRejectedValue(error);

    await expect(workerProcessors[0](job)).rejects.toBe(error);
  });

  it('should register the worker with the correct queue and concurrency', () => {
    expect(workerConstructorCalls).toContainEqual([
      reviewQueueName,
      expect.objectContaining({
        concurrency: 2,
      }),
    ]);
  });

  it('should register completed, failed, and error event handlers', () => {
    expect(registeredEvents).toEqual(expect.arrayContaining(['completed', 'failed', 'error']));
  });

  it('should release the review to PENDING on a non-final failure attempt', async () => {
    const failedJob = {
      id: reviewId,
      data: { reviewId },
      attemptsMade: 1,
      opts: { attempts: 3 },
    };

    releaseReviewForRetryMock.mockResolvedValue(undefined);

    await failedHandlers[0](failedJob, new Error('Transient error'));

    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should mark the review as FAILED on the final attempt', async () => {
    const failedJob = {
      id: reviewId,
      data: { reviewId },
      attemptsMade: 3,
      opts: { attempts: 3 },
    };

    failReviewMock.mockResolvedValue(undefined);

    await failedHandlers[0](failedJob, new Error('Persistent error'));

    expect(failReviewMock).toHaveBeenCalledWith(
      reviewId,
      'INTERNAL_ERROR',
      'All retry attempts exhausted',
    );
    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
  });

  it('should do nothing when the failed event fires without a job reference', async () => {
    await failedHandlers[0](undefined, new Error('Worker-level error'));

    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should not overwrite a completed or cancelled review on a stale failed event', async () => {
    // releaseReviewForRetry silently swallows 409 — simulate that behaviour.
    releaseReviewForRetryMock.mockResolvedValue(undefined);

    const staleJob = {
      id: reviewId,
      data: { reviewId },
      attemptsMade: 1,
      opts: { attempts: 3 },
    };

    await failedHandlers[0](staleJob, new Error('Stale job error'));

    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(failReviewMock).not.toHaveBeenCalled();
  });
});

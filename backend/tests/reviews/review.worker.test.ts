import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';
const {
  claimReviewMock,
  getReviewSourceMock,
  releaseReviewForRetryMock,
  failReviewMock,
  workerConstructorCalls,
  workerProcessors,
  registeredEvents,
} = vi.hoisted(() => ({
  claimReviewMock: vi.fn(),
  getReviewSourceMock: vi.fn(),
  releaseReviewForRetryMock: vi.fn(),
  failReviewMock: vi.fn(),
  workerConstructorCalls: [] as Array<[string, unknown]>,
  workerProcessors: [] as Array<(job: unknown) => Promise<unknown>>,
  registeredEvents: [] as string[],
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

    on(event: string, _callback: (...args: unknown[]) => void) {
      registeredEvents.push(event);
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
    attemptsMade: 0,
    opts: { attempts: 3 },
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

  it('should release the review to PENDING on a non-final processor failure', async () => {
    const retryJob = {
      id: reviewId,
      data: { reviewId },
      // attemptsMade is the count *before* this attempt; 1 of 3 means more remain.
      attemptsMade: 1,
      opts: { attempts: 3 },
    };

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockRejectedValue(new Error('Transient DB error'));
    releaseReviewForRetryMock.mockResolvedValue(undefined);

    await expect(workerProcessors[0](retryJob)).rejects.toThrow('Transient DB error');

    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should mark the review as FAILED on the final processor attempt', async () => {
    const finalJob = {
      id: reviewId,
      data: { reviewId },
      // attemptsMade + 1 === attempts means this is the last attempt.
      attemptsMade: 2,
      opts: { attempts: 3 },
    };

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockRejectedValue(new Error('Persistent error'));
    failReviewMock.mockResolvedValue(undefined);

    await expect(workerProcessors[0](finalJob)).rejects.toThrow('Persistent error');

    expect(failReviewMock).toHaveBeenCalledWith(
      reviewId,
      'INTERNAL_ERROR',
      'All retry attempts exhausted',
    );
    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
  });

  it('should not call status transitions when the review was not claimed', async () => {
    const retryJob = {
      id: reviewId,
      data: { reviewId },
      attemptsMade: 1,
      opts: { attempts: 3 },
    };

    claimReviewMock.mockResolvedValue(false);

    const result = await workerProcessors[0](retryJob);

    expect(result).toEqual({ skipped: true, reviewId });
    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should not overwrite a completed or cancelled review on a stale processor error', async () => {
    // releaseReviewForRetry silently swallows 409 for stale/already-transitioned reviews.
    const staleJob = {
      id: reviewId,
      data: { reviewId },
      attemptsMade: 1,
      opts: { attempts: 3 },
    };

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockRejectedValue(new Error('Stale error'));
    releaseReviewForRetryMock.mockResolvedValue(undefined);

    await expect(workerProcessors[0](staleJob)).rejects.toThrow('Stale error');

    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(failReviewMock).not.toHaveBeenCalled();
  });
});

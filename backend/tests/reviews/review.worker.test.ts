import {
  describe,
  it,
  expect,
  beforeEach,
  beforeAll,
  vi,
} from 'vitest';
const {
  claimReviewMock,
  getReviewSourceMock,
  workerConstructorCalls,
  workerProcessors,
  registeredEvents,
} = vi.hoisted(() => ({
  claimReviewMock: vi.fn(),
  getReviewSourceMock: vi.fn(),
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

vi.mock('../../src/modules/reviews/review.service.js', () => ({
  claimReview: claimReviewMock,
  getReviewSource: getReviewSourceMock,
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
    const queueModule = await import(
      '../../src/modules/reviews/review.queue.js'
    );
    reviewQueueName = queueModule.REVIEW_QUEUE_NAME;
    await import('../../src/modules/reviews/review.worker.js');
  });

  beforeEach(() => {
    claimReviewMock.mockReset();
    getReviewSourceMock.mockReset();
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
    expect(registeredEvents).toEqual(
      expect.arrayContaining(['completed', 'failed', 'error']),
    );
  });
});
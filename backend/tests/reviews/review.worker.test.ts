import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';

const {
  claimReviewMock,
  getReviewSourceMock,
  completeReviewMock,
  analyzeReviewMock,
  releaseReviewForRetryMock,
  failReviewMock,
  workerConstructorCalls,
  workerProcessors,
  registeredEvents,
  eventHandlers,
  loggerInfoMock,
  loggerWarnMock,
} = vi.hoisted(() => ({
  claimReviewMock: vi.fn(),
  getReviewSourceMock: vi.fn(),
  completeReviewMock: vi.fn(),
  analyzeReviewMock: vi.fn(),
  releaseReviewForRetryMock: vi.fn(),
  failReviewMock: vi.fn(),
  workerConstructorCalls: [] as Array<[string, unknown]>,
  workerProcessors: [] as Array<(job: unknown) => Promise<unknown>>,
  registeredEvents: [] as string[],
  eventHandlers: {} as Record<string, (...args: unknown[]) => void>,
  loggerInfoMock: vi.fn(),
  loggerWarnMock: vi.fn(),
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
      eventHandlers[event] = callback;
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
  redisProducerConnection: {},
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: {
    info: loggerInfoMock,
    warn: loggerWarnMock,
    error: vi.fn(),
  },
}));

vi.mock('../../src/modules/reviews/review.service.js', () => ({
  claimReview: claimReviewMock,
  getReviewSource: getReviewSourceMock,
  completeReview: completeReviewMock,
  releaseReviewForRetry: releaseReviewForRetryMock,
  failReview: failReviewMock,
}));

vi.mock('../../src/modules/reviews/review-ai.service.js', () => ({
  reviewAIService: {
    analyzeReview: analyzeReviewMock,
  },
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

  const sourceCode = 'console.log("Hello");';

  const source = {
    reviewId,
    sourceCode,
    review: {
      programmingLanguage: 'JAVASCRIPT',
      explanationLevel: 'standard',
    },
  };

  const aiResult = {
    summary: 'The code looks good.',
    fixedCode: null,
    findings: [],
    provider: 'mock',
    model: 'mock-v1',
    promptVersion: 'code-review-v3-explanation-level',
    usage: { inputTokens: 0, outputTokens: 0 },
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
    completeReviewMock.mockReset();
    analyzeReviewMock.mockReset();
    releaseReviewForRetryMock.mockReset();
    failReviewMock.mockReset();
    loggerInfoMock.mockReset();
    loggerWarnMock.mockReset();
  });

  it('should analyze source code and complete the review', async () => {
    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockResolvedValue(source);
    analyzeReviewMock.mockResolvedValue(aiResult);
    completeReviewMock.mockResolvedValue(true);

    const result = await workerProcessors[0](job);

    expect(claimReviewMock).toHaveBeenCalledWith(reviewId);

    expect(getReviewSourceMock).toHaveBeenCalledWith(reviewId);

    expect(analyzeReviewMock).toHaveBeenCalledWith({
      sourceCode,
      programmingLanguage: 'JAVASCRIPT',
      explanationLevel: 'standard',
    });

    expect(completeReviewMock).toHaveBeenCalledWith(reviewId, aiResult);

    expect(result).toEqual({
      reviewId,
      status: 'completed',
      findingCount: 0,
      provider: 'mock',
      model: 'mock-v1',
    });

    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should skip a review that has already been claimed', async () => {
    claimReviewMock.mockResolvedValue(false);

    const result = await workerProcessors[0](job);

    expect(result).toEqual({
      skipped: true,
      reviewId,
    });

    expect(getReviewSourceMock).not.toHaveBeenCalled();
    expect(analyzeReviewMock).not.toHaveBeenCalled();
    expect(completeReviewMock).not.toHaveBeenCalled();
  });

  it('should release the review when source retrieval fails before the final attempt', async () => {
    const error = new Error('Database connection failed');

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockRejectedValue(error);
    releaseReviewForRetryMock.mockResolvedValue(undefined);

    const retryJob = {
      ...job,
      attemptsMade: 1,
    };

    await expect(workerProcessors[0](retryJob)).rejects.toBe(error);

    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(failReviewMock).not.toHaveBeenCalled();
    expect(analyzeReviewMock).not.toHaveBeenCalled();
  });

  it('should release the review when AI analysis fails before the final attempt', async () => {
    const error = new Error('AI provider unavailable');

    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockResolvedValue(source);
    analyzeReviewMock.mockRejectedValue(error);
    releaseReviewForRetryMock.mockResolvedValue(undefined);

    const retryJob = {
      ...job,
      attemptsMade: 1,
    };

    await expect(workerProcessors[0](retryJob)).rejects.toBe(error);

    expect(analyzeReviewMock).toHaveBeenCalledOnce();
    expect(releaseReviewForRetryMock).toHaveBeenCalledWith(reviewId);
    expect(completeReviewMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should mark the review as FAILED on the final processor attempt', async () => {
    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockResolvedValue(source);
    analyzeReviewMock.mockRejectedValue(new Error('Persistent AI error'));
    failReviewMock.mockResolvedValue(undefined);

    const finalJob = {
      ...job,
      attemptsMade: 2,
    };

    await expect(workerProcessors[0](finalJob)).rejects.toThrow('Persistent AI error');

    expect(failReviewMock).toHaveBeenCalledWith(
      reviewId,
      'INTERNAL_ERROR',
      'Review processing failed after all retry attempts',
    );

    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(completeReviewMock).not.toHaveBeenCalled();
  });

  it('should record PROVIDERS_UNAVAILABLE when the AI provider is down on the final attempt', async () => {
    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockResolvedValue(source);
    analyzeReviewMock.mockRejectedValue(
      Object.assign(new Error('Service Unavailable'), { status: 503 }),
    );
    failReviewMock.mockResolvedValue(undefined);

    await expect(workerProcessors[0]({ ...job, attemptsMade: 2 })).rejects.toThrow(
      'Service Unavailable',
    );

    expect(failReviewMock).toHaveBeenCalledWith(
      reviewId,
      'PROVIDERS_UNAVAILABLE',
      'The AI service is temporarily unavailable. Please try again in a few minutes.',
    );
  });

  it('should skip completion when the review is no longer PROCESSING', async () => {
    claimReviewMock.mockResolvedValue(true);
    getReviewSourceMock.mockResolvedValue(source);
    analyzeReviewMock.mockResolvedValue(aiResult);
    completeReviewMock.mockResolvedValue(false);

    const result = await workerProcessors[0](job);

    expect(result).toEqual({
      skipped: true,
      reviewId,
      reason: 'stale-or-terminal',
    });

    expect(completeReviewMock).toHaveBeenCalledWith(reviewId, aiResult);
    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
  });

  it('should not call status transitions when the review was not claimed', async () => {
    claimReviewMock.mockResolvedValue(false);

    const retryJob = {
      ...job,
      attemptsMade: 1,
    };

    const result = await workerProcessors[0](retryJob);

    expect(result).toEqual({
      skipped: true,
      reviewId,
    });

    expect(releaseReviewForRetryMock).not.toHaveBeenCalled();
    expect(failReviewMock).not.toHaveBeenCalled();
    expect(completeReviewMock).not.toHaveBeenCalled();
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

  it('logs completed outcome, provider, model, and findingCount from the job return value', () => {
    eventHandlers.completed?.(job, {
      reviewId,
      status: 'completed',
      findingCount: 3,
      provider: 'gemini',
      model: 'gemini-3.8-flash',
    });

    expect(loggerInfoMock).toHaveBeenCalledWith('Review job completed', {
      jobId: reviewId,
      reviewId,
      outcome: 'completed',
      provider: 'gemini',
      model: 'gemini-3.8-flash',
      findingCount: 3,
    });
  });

  it('logs skipped jobs visibly in the completed handler', () => {
    eventHandlers.completed?.(job, {
      skipped: true,
      reviewId,
    });

    expect(loggerWarnMock).toHaveBeenCalledWith('Review job skipped', {
      jobId: reviewId,
      reviewId,
      outcome: 'skipped',
      reason: 'already-claimed',
    });
  });
});

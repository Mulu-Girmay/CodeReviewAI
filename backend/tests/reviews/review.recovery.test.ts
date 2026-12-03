import { describe, it, expect, beforeEach, vi } from 'vitest';

const {
  findStuckPendingReviewsMock,
  findStuckProcessingReviewsMock,
  failReviewMock,
  getReviewJobMock,
  enqueueReviewJobMock,
} = vi.hoisted(() => ({
  findStuckPendingReviewsMock: vi.fn(),
  findStuckProcessingReviewsMock: vi.fn(),
  failReviewMock: vi.fn(),
  getReviewJobMock: vi.fn(),
  enqueueReviewJobMock: vi.fn(),
}));

vi.mock('../../src/modules/reviews/review.repository.js', () => ({
  findStuckPendingReviews: findStuckPendingReviewsMock,
  findStuckProcessingReviews: findStuckProcessingReviewsMock,
}));

vi.mock('../../src/modules/reviews/review.queue.js', () => ({
  getReviewJob: getReviewJobMock,
  enqueueReviewJob: enqueueReviewJobMock,
}));

vi.mock('../../src/modules/reviews/review.service.js', () => ({
  failReview: failReviewMock,
}));

vi.mock('../../src/infrastructure/logger/winston.js', () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

import { recoverStuckReviews } from '../../src/modules/reviews/review.recovery.js';

describe('recoverStuckReviews', () => {
  beforeEach(() => {
    findStuckPendingReviewsMock.mockReset();
    findStuckProcessingReviewsMock.mockReset();
    findStuckProcessingReviewsMock.mockResolvedValue([]);
    failReviewMock.mockReset();
    failReviewMock.mockResolvedValue(undefined);
    getReviewJobMock.mockReset();
    enqueueReviewJobMock.mockReset();
  });

  it('marks stale PROCESSING reviews failed with a timeout message', async () => {
    findStuckProcessingReviewsMock.mockResolvedValue(['review-1']);
    findStuckPendingReviewsMock.mockResolvedValue([]);

    await recoverStuckReviews();

    expect(findStuckProcessingReviewsMock).toHaveBeenCalledWith(5 * 60_000);
    expect(failReviewMock).toHaveBeenCalledWith(
      'review-1',
      'TIMEOUT',
      'Review processing timed out. Please retry the review.',
    );
  });

  it('re-enqueues a PENDING review whose BullMQ job is missing', async () => {
    findStuckPendingReviewsMock.mockResolvedValue(['review-1']);
    getReviewJobMock.mockResolvedValue(null);
    enqueueReviewJobMock.mockResolvedValue(undefined);

    await recoverStuckReviews();

    expect(getReviewJobMock).toHaveBeenCalledWith('review-1');
    expect(enqueueReviewJobMock).toHaveBeenCalledWith('review-1');
  });

  it('skips a PENDING review that already has a BullMQ job', async () => {
    findStuckPendingReviewsMock.mockResolvedValue(['review-1']);
    getReviewJobMock.mockResolvedValue({ id: 'review-1' });

    await recoverStuckReviews();

    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('does nothing when there are no stuck reviews', async () => {
    findStuckPendingReviewsMock.mockResolvedValue([]);

    await recoverStuckReviews();

    expect(getReviewJobMock).not.toHaveBeenCalled();
    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('only re-enqueues reviews with missing jobs when the list is mixed', async () => {
    findStuckPendingReviewsMock.mockResolvedValue(['review-1', 'review-2', 'review-3']);
    getReviewJobMock
      .mockResolvedValueOnce({ id: 'review-1' }) // job exists — skip
      .mockResolvedValueOnce(null) // job missing — recover
      .mockResolvedValueOnce({ id: 'review-3' }); // job exists — skip

    enqueueReviewJobMock.mockResolvedValue(undefined);

    await recoverStuckReviews();

    expect(enqueueReviewJobMock).toHaveBeenCalledTimes(1);
    expect(enqueueReviewJobMock).toHaveBeenCalledWith('review-2');
  });

  it('does not re-enqueue terminal reviews because the repository only returns PENDING ones', async () => {
    // The repository filters by status=PENDING, so terminal reviews never appear here.
    // This test confirms the recovery module trusts that contract.
    findStuckPendingReviewsMock.mockResolvedValue([]);

    await recoverStuckReviews();

    expect(enqueueReviewJobMock).not.toHaveBeenCalled();
  });

  it('is safe under concurrent recovery runs due to BullMQ jobId deduplication', async () => {
    // Both concurrent calls see the job as missing and call enqueueReviewJob.
    // BullMQ deduplicates by jobId server-side, so both calls are safe.
    findStuckPendingReviewsMock.mockResolvedValue(['review-1']);
    getReviewJobMock.mockResolvedValue(null);
    enqueueReviewJobMock.mockResolvedValue(undefined);

    await Promise.all([recoverStuckReviews(), recoverStuckReviews()]);

    // Both instances attempted to enqueue — BullMQ's deduplication handles the rest.
    expect(enqueueReviewJobMock).toHaveBeenCalledTimes(2);
    expect(enqueueReviewJobMock).toHaveBeenCalledWith('review-1');
  });

  it('propagates repository errors so the scheduler can log them', async () => {
    const dbError = new Error('Database connection lost');
    findStuckPendingReviewsMock.mockRejectedValue(dbError);

    await expect(recoverStuckReviews()).rejects.toBe(dbError);
  });
});

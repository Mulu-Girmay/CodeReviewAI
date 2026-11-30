import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppError } from '../../src/common/errors/app-error.js';
import { ReviewStatus } from '../../src/generated/prisma/enums.js';
import { claimReview } from '../../src/modules/reviews/review.service.js';

const {
  findReviewLifecycleStateMock,
  transitionReviewRecordMock,
} = vi.hoisted(() => ({
  findReviewLifecycleStateMock: vi.fn(),
  transitionReviewRecordMock: vi.fn(),
}));

vi.mock('../../src/modules/reviews/review.repository.js', () => ({
  findReviewLifecycleState: findReviewLifecycleStateMock,
  transitionReviewRecord: transitionReviewRecordMock,
  findReviewLifecycleStateForUser: vi.fn(),
  createReviewRecord: vi.fn(),
  deleteReviewForUser: vi.fn(),
  findReviewForUser: vi.fn(),
  listReviewsForUser: vi.fn(),
}));

describe('claimReview', () => {
  const reviewId = 'review-123';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return true when a pending review is successfully claimed', async () => {
    findReviewLifecycleStateMock.mockResolvedValue({
      status: ReviewStatus.PENDING,
      attemptCount: 0,
    });

    transitionReviewRecordMock.mockResolvedValue('updated');

    const result = await claimReview(reviewId);

    expect(result).toBe(true);

    expect(findReviewLifecycleStateMock).toHaveBeenCalledWith(reviewId);

    expect(transitionReviewRecordMock).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewId,
        expectedStatus: ReviewStatus.PENDING,
        expectedAttemptCount: 0,
        newStatus: ReviewStatus.PROCESSING,
      }),
    );
  });

  it('should return false when the review has already been claimed', async () => {
    findReviewLifecycleStateMock.mockResolvedValue({
      status: ReviewStatus.PROCESSING,
      attemptCount: 1,
    });

    const result = await claimReview(reviewId);

    expect(result).toBe(false);

    expect(transitionReviewRecordMock).not.toHaveBeenCalled();
  });

  it('should return false when the review does not exist', async () => {
    findReviewLifecycleStateMock.mockResolvedValue(null);

    const result = await claimReview(reviewId);

    expect(result).toBe(false);
  });

  it('should propagate unexpected database errors', async () => {
    const databaseError = new Error('Database connection failed');

    findReviewLifecycleStateMock.mockRejectedValue(databaseError);

    await expect(claimReview(reviewId)).rejects.toBe(databaseError);
  });
});
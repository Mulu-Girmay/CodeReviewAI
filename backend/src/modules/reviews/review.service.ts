import { createHash } from 'node:crypto';
import { AppError } from '../../common/errors/app-error.js';
import { FailureReason, ReviewStatus } from '../../generated/prisma/enums.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import {
  createReviewRecord,
  findReviewForUser,
  findReviewLifecycleState,
  listReviewsForUser,
  transitionReviewRecord,
} from './review.repository.js';
import type { ReviewListQuery, ReviewSubmissionInput } from './review.validation.js';

const REVIEW_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export const createReview = async (user: AuthenticatedUser, input: ReviewSubmissionInput) => {
  if (user.role !== 'DEVELOPER') {
    throw new AppError('Only developers can submit reviews', 403);
  }

  const contentHash = createHash('sha256').update(input.sourceCode, 'utf8').digest('hex');
  const lineCount = input.sourceCode.split(/\r\n|\n|\r/).length;

  return createReviewRecord({
    ...input,
    userId: user.id,
    contentHash,
    lineCount,
    expiresAt: new Date(Date.now() + REVIEW_RETENTION_MS),
  });
};

export type TransitionReviewStatusInput =
  | {
      reviewId: string;
      newStatus: typeof ReviewStatus.COMPLETED;
      summary: string;
    }
  | {
      reviewId: string;
      newStatus: typeof ReviewStatus.FAILED;
      failureReason: FailureReason;
      failureMessage?: string;
    }
  | {
      reviewId: string;
      newStatus: Exclude<ReviewStatus, typeof ReviewStatus.COMPLETED | typeof ReviewStatus.FAILED>;
    };

const ALLOWED_TRANSITIONS: Record<ReviewStatus, readonly ReviewStatus[]> = {
  [ReviewStatus.PENDING]: [ReviewStatus.PROCESSING, ReviewStatus.CANCELLED],
  [ReviewStatus.PROCESSING]: [
    ReviewStatus.COMPLETED,
    ReviewStatus.FAILED,
    ReviewStatus.CANCELLED,
    ReviewStatus.PENDING,
  ],
  [ReviewStatus.COMPLETED]: [],
  [ReviewStatus.FAILED]: [ReviewStatus.PENDING],
  [ReviewStatus.CANCELLED]: [],
};

export const transitionReviewStatus = async (input: TransitionReviewStatusInput) => {
  if (
    input.newStatus === ReviewStatus.FAILED &&
    !Object.values(FailureReason).includes(input.failureReason)
  ) {
    throw new AppError('A valid failure reason is required', 400);
  }

  if (input.newStatus === ReviewStatus.COMPLETED && typeof input.summary !== 'string') {
    throw new AppError('A summary is required to complete a review', 400);
  }

  const lifecycleState = await findReviewLifecycleState(input.reviewId);

  if (!lifecycleState) {
    throw new AppError('Review not found', 404);
  }

  if (!ALLOWED_TRANSITIONS[lifecycleState.status].includes(input.newStatus)) {
    throw new AppError(
      `Transition from ${lifecycleState.status} to ${input.newStatus} is not allowed`,
      409,
    );
  }

  const result = await transitionReviewRecord({
    ...input,
    expectedStatus: lifecycleState.status,
    expectedAttemptCount: lifecycleState.attemptCount,
    transitionedAt: new Date(),
  });

  if (result === 'timeout-retry-used') {
    throw new AppError('The timeout retry has already been used for this review', 409);
  }

  if (result === 'stale') {
    throw new AppError('Review status changed before the transition could be applied', 409);
  }

  return {
    reviewId: input.reviewId,
    status: input.newStatus,
  };
};

export const listReviews = async (userId: string, query: ReviewListQuery) => {
  const { reviews, total } = await listReviewsForUser(userId, query);

  return {
    reviews,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getReview = async (userId: string, reviewId: string) => {
  const review = await findReviewForUser(reviewId, userId);

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  return review;
};

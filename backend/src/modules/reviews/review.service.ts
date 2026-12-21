import { createHash } from 'node:crypto';
import { env } from '../../config/environment.js';
import { AppError } from '../../common/errors/app-error.js';
import { FailureReason, ReviewStatus } from '../../generated/prisma/enums.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { enqueueReviewJob } from './review.queue.js';
import {
  createReusedReviewRecord,
  createReviewRecord,
  deleteReviewForUser,
  findReviewForUser,
  findReviewLifecycleState,
  findReviewLifecycleStateForUser,
  findReusableReviewForUser,
  listReviewsForUser,
  countRecentNonReusedReviews,
  transitionReviewRecord,
  findReviewSource,
} from './review.repository.js';
import type { ReviewListQuery, ReviewSubmissionInput } from './review.validation.js';
import { completeReviewRecord } from './review.repository.js';
import { PROMPT_VERSION } from './review-ai.service.js';
import type { ReviewFindingInput } from '../../ai/interfaces/ai.types.js';
const REVIEW_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export const createReview = async (user: AuthenticatedUser, input: ReviewSubmissionInput) => {
  if (user.role !== 'DEVELOPER') {
    throw new AppError('Only developers can submit reviews', 403);
  }

  const contentHash = createHash('sha256').update(input.sourceCode, 'utf8').digest('hex');

  const lineCount = input.sourceCode.split(/\r\n|\n|\r/).length;

  // 1. Reuse: the same user already reviewed this exact content with the current prompt
  //    version, so copy that result instead of spending another AI call.
  const reusable = await findReusableReviewForUser({
    userId: user.id,
    contentHash,
    programmingLanguage: input.programmingLanguage,
    promptVersion: PROMPT_VERSION,
    explanationLevel: input.explanationLevel,
  });

  if (reusable) {
    const reusedReview = await createReusedReviewRecord({
      ...input,
      userId: user.id,
      contentHash,
      lineCount,
      expiresAt: new Date(Date.now() + REVIEW_RETENTION_MS),
      reuse: reusable,
    });

    return reusedReview;
  }

  // 2. Daily quota: only non-cached reviews count against the rolling 24-hour limit.
  const dailyLimit = env.DAILY_REVIEW_LIMIT;

  if (dailyLimit > 0) {
    const windowStart = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const usedQuota = await countRecentNonReusedReviews(user.id, windowStart);

    if (usedQuota >= dailyLimit) {
      throw new AppError(
        `Daily review limit reached (${dailyLimit} reviews per 24 hours). Please try again later.`,
        429,
      );
    }
  }

  // 3. Save the review and source code in PostgreSQL.
  const review = await createReviewRecord({
    ...input,
    userId: user.id,
    contentHash,
    lineCount,
    expiresAt: new Date(Date.now() + REVIEW_RETENTION_MS),
  });

  // 4. Enqueue the review for background processing.
  await enqueueReviewJob(review.id);

  // 5. Return the created review.
  return review;
};

type TransitionReviewStatusInputBase = {
  reviewId: string;
  userId?: string;
};

export type TransitionReviewStatusInput = TransitionReviewStatusInputBase &
  (
    | {
        newStatus: typeof ReviewStatus.COMPLETED;
        summary: string;
      }
    | {
        newStatus: typeof ReviewStatus.FAILED;
        failureReason: FailureReason;
        failureMessage?: string;
      }
    | {
        newStatus: Exclude<
          ReviewStatus,
          typeof ReviewStatus.COMPLETED | typeof ReviewStatus.FAILED
        >;
        isWorkerRetry?: boolean;
      }
  );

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

const applyReviewStatusTransition = async (
  input: TransitionReviewStatusInput,
  requiredCurrentStatus?: ReviewStatus,
) => {
  if (
    input.newStatus === ReviewStatus.FAILED &&
    !Object.values(FailureReason).includes(input.failureReason)
  ) {
    throw new AppError('A valid failure reason is required', 400);
  }

  if (input.newStatus === ReviewStatus.COMPLETED && typeof input.summary !== 'string') {
    throw new AppError('A summary is required to complete a review', 400);
  }

  const lifecycleState =
    input.userId === undefined
      ? await findReviewLifecycleState(input.reviewId)
      : await findReviewLifecycleStateForUser(input.reviewId, input.userId);

  if (!lifecycleState) {
    throw new AppError('Review not found', 404);
  }

  if (requiredCurrentStatus !== undefined && lifecycleState.status !== requiredCurrentStatus) {
    throw new AppError(
      `Transition from ${lifecycleState.status} to ${input.newStatus} is not allowed`,
      409,
    );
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

export const transitionReviewStatus = (input: TransitionReviewStatusInput) =>
  applyReviewStatusTransition(input);

export const cancelReview = (userId: string, reviewId: string) =>
  applyReviewStatusTransition({
    userId,
    reviewId,
    newStatus: ReviewStatus.CANCELLED,
  });

export const retryReview = async (userId: string, reviewId: string) => {
  const result = await applyReviewStatusTransition(
    {
      userId,
      reviewId,
      newStatus: ReviewStatus.PENDING,
    },
    ReviewStatus.FAILED,
  );

  await enqueueReviewJob(reviewId);

  return result;
};

export const deleteReview = async (userId: string, reviewId: string) => {
  const result = await deleteReviewForUser(reviewId, userId);

  if (result.count !== 1) {
    throw new AppError('Review not found', 404);
  }

  return { reviewId };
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
export async function claimReview(reviewId: string): Promise<boolean> {
  try {
    await applyReviewStatusTransition(
      {
        reviewId,
        newStatus: ReviewStatus.PROCESSING,
      },
      ReviewStatus.PENDING,
    );

    return true;
  } catch (error) {
    if (error instanceof AppError && [404, 409].includes(error.statusCode)) {
      return false;
    }

    throw error;
  }
}
/**
 * Called by the worker before a BullMQ retry attempt.
 * Transitions PROCESSING → PENDING so the next attempt can claim it.
 * Silently ignores stale/already-transitioned reviews.
 */
export const releaseReviewForRetry = async (reviewId: string): Promise<void> => {
  try {
    await applyReviewStatusTransition({
      reviewId,
      newStatus: ReviewStatus.PENDING,
      isWorkerRetry: true,
    });
  } catch (error) {
    if (error instanceof AppError && [404, 409].includes(error.statusCode)) {
      return;
    }
    throw error;
  }
};

/**
 * Called by the worker on the final failed attempt.
 * Transitions PROCESSING → FAILED with the given reason.
 * Silently ignores stale/already-transitioned reviews.
 */
export const failReview = async (
  reviewId: string,
  failureReason: FailureReason,
  failureMessage?: string,
): Promise<void> => {
  try {
    await applyReviewStatusTransition({
      reviewId,
      newStatus: ReviewStatus.FAILED,
      failureReason,
      failureMessage,
    });
  } catch (error) {
    if (error instanceof AppError && [404, 409].includes(error.statusCode)) {
      return;
    }
    throw error;
  }
};

export const getReviewSource = async (reviewId: string) => {
  const source = await findReviewSource(reviewId);

  if (!source) {
    throw new AppError('Review source not found', 404);
  }

  return source;
};

type CompleteReviewInput = {
  summary: string;
  fixedCode: string | null;
  findings: ReviewFindingInput[];
  provider: string;
  model: string;
  promptVersion: string;
  usage?: { inputTokens: number; outputTokens: number };
};

export async function completeReview(
  reviewId: string,
  result: CompleteReviewInput,
): Promise<boolean> {
  // 1. Retrieve the current review state.
  const lifecycleState = await findReviewLifecycleState(reviewId);

  // 2. Only PROCESSING reviews can be completed.
  if (!lifecycleState || lifecycleState.status !== ReviewStatus.PROCESSING) {
    return false;
  }

  // 3. Save the AI result and complete the review atomically.
  const completion = await completeReviewRecord({
    reviewId,
    userId: lifecycleState.userId,
    expectedAttemptCount: lifecycleState.attemptCount,
    ...result,
    transitionedAt: new Date(),
  });

  // 4. Report whether the completion succeeded.
  return completion === 'updated';
}

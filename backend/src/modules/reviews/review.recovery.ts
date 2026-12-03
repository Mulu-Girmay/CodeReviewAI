import { FailureReason } from '../../generated/prisma/enums.js';
import logger from '../../infrastructure/logger/winston.js';
import { enqueueReviewJob, getReviewJob } from './review.queue.js';
import { findStuckPendingReviews, findStuckProcessingReviews } from './review.repository.js';
import { failReview } from './review.service.js';

// Only consider reviews that have been PENDING for at least this long,
// to avoid racing with brand-new submissions that haven't been enqueued yet.
const STUCK_THRESHOLD_MS = 30_000;
const PROCESSING_TIMEOUT_MS = 5 * 60_000;

export async function recoverStuckReviews(): Promise<void> {
  const stuckProcessingReviewIds = await findStuckProcessingReviews(PROCESSING_TIMEOUT_MS);

  for (const reviewId of stuckProcessingReviewIds) {
    await failReview(
      reviewId,
      FailureReason.TIMEOUT,
      'Review processing timed out. Please retry the review.',
    );
    logger.warn('Recovery: marked stale PROCESSING review as failed', { reviewId });
  }

  const reviewIds = await findStuckPendingReviews(STUCK_THRESHOLD_MS);

  if (reviewIds.length === 0) {
    return;
  }

  logger.info('Recovery: found stuck PENDING reviews', { count: reviewIds.length });

  let recovered = 0;
  let skipped = 0;

  for (const reviewId of reviewIds) {
    const existingJob = await getReviewJob(reviewId);

    if (existingJob) {
      skipped++;
      continue;
    }

    // jobId === reviewId, so BullMQ deduplicates concurrent recovery calls automatically.
    await enqueueReviewJob(reviewId);
    recovered++;
    logger.info('Recovery: re-enqueued missing job', { reviewId });
  }

  logger.info('Recovery: run complete', { recovered, skipped });
}

export function startRecoveryScheduler(intervalMs = 60_000): NodeJS.Timeout {
  logger.info('Recovery scheduler started', { intervalMs });
  return setInterval(() => {
    recoverStuckReviews().catch((error: unknown) => {
      logger.error('Recovery: run failed', {
        error: error instanceof Error ? error.message : String(error),
      });
    });
  }, intervalMs);
}

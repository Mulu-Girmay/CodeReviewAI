import { Worker } from 'bullmq';
import { FailureReason } from '../../generated/prisma/enums.js';
import { redisConnection } from '../../infrastructure/queue/redis.connection.js';
import logger from '../../infrastructure/logger/winston.js';
import { REVIEW_QUEUE_NAME, type ReviewJobData } from './review.queue.js';
import {
  claimReview,
  failReview,
  getReviewSource,
  releaseReviewForRetry,
} from './review.service.js';

export const reviewWorker = new Worker<ReviewJobData>(
  REVIEW_QUEUE_NAME,
  async (job) => {
    const { reviewId } = job.data;

    // 1. Claim the review (PENDING → PROCESSING).
    const claimed = await claimReview(reviewId);

    if (!claimed) {
      return { skipped: true, reviewId };
    }

    try {
      // 2. Retrieve source code from PostgreSQL.
      const source = await getReviewSource(reviewId);

      // 3. Temporary placeholder until AI Gateway integration.
      return {
        reviewId,
        sourceRetrieved: Boolean(source.sourceCode),
        status: 'ready-for-analysis',
      };
    } catch (error) {
      const isFinalAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? 1);

      if (isFinalAttempt) {
        // All attempts exhausted — persist FAILED before BullMQ discards the job.
        await failReview(reviewId, FailureReason.INTERNAL_ERROR, 'All retry attempts exhausted');
      } else {
        // Transient failure — release back to PENDING so the next attempt can claim it.
        await releaseReviewForRetry(reviewId);
      }

      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 2,
  },
);

reviewWorker.on('completed', (job) => {
  logger.info('Review job completed', { jobId: job.id });
});

reviewWorker.on('failed', (job, error) => {
  if (!job) {
    logger.error('Review job failed without job reference', { error: error.message });
    return;
  }

  const isFinalAttempt = job.attemptsMade >= (job.opts.attempts ?? 1);

  if (isFinalAttempt) {
    logger.error('Review job permanently failed', { jobId: job.id, reviewId: job.data.reviewId });
  } else {
    logger.warn('Review job failed, will retry', {
      jobId: job.id,
      reviewId: job.data.reviewId,
      attempt: job.attemptsMade,
    });
  }
});

reviewWorker.on('error', (error) => {
  logger.error('Review worker error', { error: error.message });
});

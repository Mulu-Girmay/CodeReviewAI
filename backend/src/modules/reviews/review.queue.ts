import { Queue } from 'bullmq';
import { redisConnection } from '../../infrastructure/queue/redis.connection.js';

export interface ReviewJobData {
  reviewId: string;
}

export const REVIEW_QUEUE_NAME = 'review-processing';

export const reviewQueue = new Queue<ReviewJobData>(REVIEW_QUEUE_NAME, {
  connection: redisConnection,
});

export async function enqueueReviewJob(reviewId: string) {
  return reviewQueue.add(
    'process-review',
    { reviewId },
    {
      jobId: reviewId,
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
    },
  );
}

/**
 * Returns the BullMQ job for a review, or null if it does not exist.
 * Safe to call concurrently — BullMQ's getJob is a read-only Redis lookup.
 */
export async function getReviewJob(reviewId: string) {
  return reviewQueue.getJob(reviewId);
}

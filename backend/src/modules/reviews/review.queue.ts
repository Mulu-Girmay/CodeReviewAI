import { Queue } from 'bullmq';
import type { ConnectionOptions } from 'bullmq';
import { redisProducerConnection } from '../../infrastructure/queue/redis.connection.js';

export interface ReviewJobData {
  reviewId: string;
}

export const REVIEW_QUEUE_NAME = 'review-processing';

/**
 * Creates a BullMQ Queue for review processing.
 * Accepts an optional queue name and connection for test isolation.
 */
export function createReviewQueue(
  queueName: string = REVIEW_QUEUE_NAME,
  connection: ConnectionOptions = redisProducerConnection,
) {
  return new Queue<ReviewJobData>(queueName, { connection });
}

export const reviewQueue = createReviewQueue();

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

export async function closeReviewQueue(): Promise<void> {
  await reviewQueue.close();
}

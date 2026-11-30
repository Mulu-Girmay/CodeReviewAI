import { Worker } from 'bullmq';
import { redisConnection } from '../../infrastructure/queue/redis.connection.js';
import { AppError } from '../../common/errors/app-error.js';
import {
  REVIEW_QUEUE_NAME,
  type ReviewJobData,
} from './review.queue.js';
import { claimReview, getReviewSource } from './review.service.js';

export const reviewWorker = new Worker<ReviewJobData>(
  REVIEW_QUEUE_NAME,
  async (job) => {
    const { reviewId } = job.data;

    // 1. Claim the review.
    const claimed = await claimReview(reviewId);

    if (!claimed) {
      return { skipped: true, reviewId };
    }

    // 2. Retrieve source code from PostgreSQL.
    const source = await getReviewSource(reviewId);

    // 3. Temporary placeholder until AI Gateway integration.
    return {
      reviewId,
      sourceRetrieved: Boolean(source.sourceCode),
      status: 'ready-for-analysis',
    };
  },
  {
    connection: redisConnection,
    concurrency: 2,
  },
);

reviewWorker.on('completed', (job, result) => {
  console.log(`Job ${job.id} completed:`, result);
});

reviewWorker.on('failed', (job, error) => {
  console.error(`Job ${job?.id} failed:`, error.message);
});

reviewWorker.on('error', (error) => {
  console.error('Worker error:', error);
});
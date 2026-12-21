import { Worker } from 'bullmq';
import type { ConnectionOptions } from 'bullmq';
import { redisConnection } from '../../infrastructure/queue/redis.connection.js';
import logger from '../../infrastructure/logger/winston.js';
import { REVIEW_QUEUE_NAME, type ReviewJobData } from './review.queue.js';
import {
  claimReview,
  completeReview,
  failReview,
  getReviewSource,
  releaseReviewForRetry,
} from './review.service.js';
import { reviewAIService } from './review-ai.service.js';
import { classifyReviewFailure } from './review-failure.js';

type ReviewJob = {
  id?: string;
  data: ReviewJobData;
  attemptsMade: number;
  opts: { attempts?: number };
};

/**
 * The core processor logic, extracted so it can be reused by both the
 * production worker singleton and test workers on isolated queues.
 */
export async function processReviewJob(job: ReviewJob): Promise<ProcessReviewJobResult> {
  const { reviewId } = job.data;

  // 1. Claim the review.
  const claimed = await claimReview(reviewId);

  if (!claimed) {
    return { skipped: true, reviewId };
  }

  try {
    // 2. Retrieve source code and programming language.
    const source = await getReviewSource(reviewId);

    // 3. Analyze the source code using the configured AI provider.
    const result = await reviewAIService.analyzeReview({
      sourceCode: source.sourceCode,
      programmingLanguage: source.review.programmingLanguage,
      explanationLevel: source.review.explanationLevel === 'beginner' ? 'beginner' : 'standard',
    });

    // 4. Persist the AI result and complete the review.
    const completed = await completeReview(reviewId, result);

    if (!completed) {
      return { skipped: true, reviewId, reason: 'stale-or-terminal' };
    }

    return {
      reviewId,
      status: 'completed',
      findingCount: result.findings.length,
      provider: result.provider,
      model: result.model,
    };
  } catch (error) {
    const isFinalAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? 1);

    if (isFinalAttempt) {
      const failure = classifyReviewFailure(error);
      await failReview(reviewId, failure.reason, failure.message);
    } else {
      await releaseReviewForRetry(reviewId);
    }

    throw error;
  }
}

export type ProcessReviewJobResult =
  | { skipped: true; reviewId: string; reason?: string }
  | {
      skipped?: false;
      reviewId: string;
      status: 'completed';
      findingCount: number;
      provider: string;
      model: string;
    };

/**
 * Creates a BullMQ Worker for review processing.
 * Accepts an optional queue name and connection for test isolation.
 */
export function createReviewWorker(
  queueName: string = REVIEW_QUEUE_NAME,
  connection: ConnectionOptions = redisConnection,
) {
  const worker = new Worker<ReviewJobData, ProcessReviewJobResult>(queueName, processReviewJob, {
    connection,
    concurrency: 2,
  });

  worker.on('completed', (job, result) => {
    if (result?.skipped) {
      logger.warn('Review job skipped', {
        jobId: job.id,
        reviewId: result.reviewId,
        outcome: 'skipped',
        reason: result.reason ?? 'already-claimed',
      });
      return;
    }

    logger.info('Review job completed', {
      jobId: job.id,
      reviewId: result?.reviewId ?? job.data.reviewId,
      outcome: 'completed',
      provider: result?.provider,
      model: result?.model,
      findingCount: result?.findingCount,
    });
  });

  worker.on('failed', (job, error) => {
    if (!job) {
      logger.error('Review job failed without job reference', { error: error.message });
      return;
    }

    const isFinalAttempt = job.attemptsMade >= (job.opts.attempts ?? 1);

    if (isFinalAttempt) {
      logger.error('Review job permanently failed', {
        jobId: job.id,
        reviewId: job.data.reviewId,
      });
    } else {
      logger.warn('Review job failed, will retry', {
        jobId: job.id,
        reviewId: job.data.reviewId,
        attempt: job.attemptsMade,
      });
    }
  });

  worker.on('error', (error) => {
    logger.error('Review worker error', { error: error.message });
  });

  return worker;
}

export const reviewWorker = createReviewWorker();

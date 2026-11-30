import { randomUUID } from 'node:crypto';
import { enqueueReviewJob, reviewQueue } from '../modules/reviews/review.queue.js';
import { redisConnection } from '../infrastructure/queue/redis.connection.js';

async function testReviewQueue() {
  const reviewId = randomUUID();

  try {
    const job = await enqueueReviewJob(reviewId);

    console.log('Job added:', job.id);
    console.log('Job name:', job.name);
    console.log('Job data:', job.data);
    console.log('Job state:', await job.getState());


  } finally {
    await reviewQueue.close();
    await redisConnection.quit();
  }
}

testReviewQueue().catch((error: unknown) => {
  console.error('Queue test failed:', error);
  process.exitCode = 1;
});
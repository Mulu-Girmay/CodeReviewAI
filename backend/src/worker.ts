import { reviewWorker } from './modules/reviews/review.worker.js';
import { closeReviewQueue } from './modules/reviews/review.queue.js';
import { startRecoveryScheduler } from './modules/reviews/review.recovery.js';
import { prisma } from './infrastructure/database/db.js';
import { closeRedisConnections } from './infrastructure/queue/redis.connection.js';
import logger from './infrastructure/logger/winston.js';

const recoveryScheduler = startRecoveryScheduler();

logger.info('Review worker and recovery scheduler started');

const shutdown = async (signal: string): Promise<void> => {
  logger.info(`${signal} received. Shutting down worker...`);
  clearInterval(recoveryScheduler);

  try {
    await reviewWorker.close();
    await closeReviewQueue();
    await closeRedisConnections();
    await prisma.$disconnect();
    logger.info('Worker connections closed successfully.');
  } catch (error) {
    logger.error('Error during worker shutdown', { error });
    process.exitCode = 1;
  }
};

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

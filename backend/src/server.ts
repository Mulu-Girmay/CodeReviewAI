import app from './app.js';
import { env } from './config/environment.js';
import logger from './infrastructure/logger/winston.js';
import { prisma } from './infrastructure/database/db.js';
import { closeRedisConnections } from './infrastructure/queue/redis.connection.js';
import { closeReviewQueue } from './modules/reviews/review.queue.js';
import { type Server } from 'node:http';
import { startRecoveryScheduler } from './modules/reviews/review.recovery.js';

const recoveryScheduler = startRecoveryScheduler();
const server: Server = app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT}`);
});
const shutdown = (signal: string): void => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  clearInterval(recoveryScheduler);

  server.close(async (error) => {
    if (error) {
      logger.error('Error while closing HTTP server', { error });
      process.exitCode = 1;
    }

    try {
      await closeReviewQueue();
      await closeRedisConnections();
      await prisma.$disconnect();
      logger.info('Database and queue connections closed successfully.');
    } catch (error) {
      logger.error('Error during graceful shutdown', { error });
      process.exitCode = 1;
    }
  });
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

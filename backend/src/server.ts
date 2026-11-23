import app from './app.js';
import { env } from './config/environment.js';
import logger from './infrastructure/logger/winston.js';
import { prisma } from './infrastructure/database/db.js';
import { type Server } from 'node:http';

const server: Server = app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT}`);
});
const shutdown = (signal: string): void => {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  server.close(async (error) => {
    if (error) {
      logger.error('Error while closing HTTP server', { error });
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();
      logger.info('Database connection closed successfully.');
    } catch (error) {
      logger.error('Error while disconnecting Prisma', { error });
      process.exitCode = 1;
    }
  });
};

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

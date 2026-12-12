import { Redis } from 'ioredis';
import { env } from '../../config/environment.js';
import logger from '../logger/winston.js';

export const redisConnection = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: null,
});

export const redisProducerConnection = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  connectTimeout: 3_000,
  retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1_000)),
});

for (const [role, client] of [
  ['worker', redisConnection],
  ['producer', redisProducerConnection],
] as const) {
  client.on('error', (error: Error) => {
    logger.error('Redis connection error', { role, error: error.message });
  });
}

export async function closeRedisConnections(): Promise<void> {
  await Promise.allSettled([redisProducerConnection.quit(), redisConnection.quit()]);
}

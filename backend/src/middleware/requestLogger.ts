import type { RequestHandler } from 'express';

import logger from '../infrastructure/logger/winston.js';

export const requestLogger: RequestHandler = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const endTime = process.hrtime.bigint();

    const durationMs = Number(endTime - startTime) / 1_000_000;

    const logData = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };

    if (res.statusCode >= 500) {
      logger.error('HTTP request failed', logData);
    } else if (res.statusCode >= 400) {
      logger.warn('HTTP request returned a client error', logData);
    } else {
      logger.info('HTTP request completed', logData);
    }
  });

  next();
};

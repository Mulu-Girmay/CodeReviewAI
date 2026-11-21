import type { ErrorRequestHandler } from 'express';

import { AppError } from '../common/errors/app-error.js';
import { env } from '../config/environment.js';
import logger from '../infrastructure/logger/winston.js';

export const exceptionHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;

  const message = error instanceof AppError ? error.message : 'Internal server error';

  logger.error('Request failed', {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    errorName: error instanceof Error ? error.name : 'UnknownError',
    errorMessage: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV !== 'production' && {
      stack: error instanceof Error ? error.stack : undefined,
    }),
  });
};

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
  const isExpectedError = error instanceof AppError;

  logger.error('Request failed', {
    method: req.method,
    path: req.path,
    statusCode,
    errorName: error instanceof Error ? error.name : 'UnknownError',
    errorMessage: isExpectedError ? error.message : 'Unhandled request error',
    ...(isExpectedError && { stack: error.stack }),
  });

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV !== 'production' && {
      stack: error instanceof Error ? error.stack : undefined,
    }),
  });
};

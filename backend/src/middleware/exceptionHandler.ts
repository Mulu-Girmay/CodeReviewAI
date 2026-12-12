import type { ErrorRequestHandler } from 'express';

import { AppError } from '../common/errors/app-error.js';
import { env } from '../config/environment.js';
import logger from '../infrastructure/logger/winston.js';

type HttpBodyError = Error & {
  status?: number;
  statusCode?: number;
  type?: string;
};

function resolveHttpError(error: unknown): {
  statusCode: number;
  message: string;
  isExpectedError: boolean;
} {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      isExpectedError: true,
    };
  }

  if (error instanceof Error) {
    const httpError = error as HttpBodyError;
    const status = httpError.statusCode ?? httpError.status;

    if (
      httpError.type === 'entity.parse.failed' ||
      (error instanceof SyntaxError && status === 400)
    ) {
      return {
        statusCode: 400,
        message: 'Invalid JSON payload',
        isExpectedError: true,
      };
    }

    if (httpError.type === 'entity.too.large' || status === 413) {
      return {
        statusCode: 413,
        message: 'Request payload too large',
        isExpectedError: true,
      };
    }
  }

  return {
    statusCode: 500,
    message: 'Internal server error',
    isExpectedError: false,
  };
}

export const exceptionHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const { statusCode, message, isExpectedError } = resolveHttpError(error);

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

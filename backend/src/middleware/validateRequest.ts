import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../common/errors/app-error.js';

type RequestTarget = 'body' | 'query' | 'params';
export const validateRequest = (
  schema: z.ZodType,
  target: RequestTarget = 'body',
): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const field = issue.path.join('.') || target;
          return `${field}: ${issue.message}`;
        })
        .join(', ');

      return next(new AppError(message, 400));
    }

    if (target === 'query') {
      Object.defineProperty(req, target, {
        configurable: true,
        enumerable: true,
        value: result.data,
        writable: true,
      });
    } else {
      Object.assign(req, { [target]: result.data });
    }

    next();
  };
};

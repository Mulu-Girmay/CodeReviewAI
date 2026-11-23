import type { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../common/errors/app-error.js';
import { registerSchema } from '../modules/auth/auth.validation.js';

type RequestTarget = 'body' | 'query' | 'params';
export type RegisterInput = z.infer<typeof registerSchema>;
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

    Object.assign(req, { [target]: result.data });

    next();
  };
};

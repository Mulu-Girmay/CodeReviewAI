import type { RequestHandler } from 'express';
import { AppError } from '../common/errors/app-error.js';

export const requirePasswordChangeComplete: RequestHandler = (req, _res, next) => {
  if (req.user?.mustChangePassword) {
    return next(new AppError('Change your temporary password before continuing', 403));
  }

  return next();
};

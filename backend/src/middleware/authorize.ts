import type { RequestHandler } from 'express';
import { AppError } from '../common/errors/app-error.js';

type UserRole = 'DEVELOPER' | 'ADMINISTRATOR';

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };
};

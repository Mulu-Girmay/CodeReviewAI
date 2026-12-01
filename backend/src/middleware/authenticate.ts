import type { RequestHandler } from 'express';
import { AppError } from '../common/errors/app-error.js';
import { verifyAccessToken } from '../modules/auth/auth.token.js';
import { findUserById } from '../modules/auth/auth.repository.js';

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.headers.authorization;

  // 1. Check whether the Authorization header exists.
  if (!authorization) {
    return next(new AppError('Authentication required', 401));
  }

  // 2. Extract the Bearer token.
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next(new AppError('Invalid authorization header', 401));
  }

  let payload;

  try {
    payload = verifyAccessToken(match[1]);
  } catch {
    return next(new AppError('Invalid or expired access token', 401));
  }

  const user = await findUserById(payload.sub);

  if (!user || user.status !== 'ACTIVE' || user.authTokenVersion !== payload.authTokenVersion) {
    return next(new AppError('Invalid or expired access token', 401));
  }

  req.user = {
    id: user.id,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  };

  return next();
};

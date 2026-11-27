import type { RequestHandler } from 'express';
import { AppError } from '../common/errors/app-error.js';
import { verifyAccessToken } from '../modules/auth/auth.token.js';

export const authenticate: RequestHandler = (req, _res, next) => {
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

  try {
    // 3. Verify the access token.
    const payload = verifyAccessToken(match[1]);

    // 4. Attach authenticated user information to the request.
    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    return next();
  } catch {
    // 5. Reject invalid, expired, or incorrectly structured tokens.
    return next(new AppError('Invalid or expired access token', 401));
  }
};

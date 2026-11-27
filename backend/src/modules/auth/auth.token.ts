import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/environment.js';
import { randomUUID } from 'node:crypto';
type TokenType = 'access' | 'refresh';

export type UserRole = 'DEVELOPER' | 'ADMINISTRATOR';

interface AuthTokenPayload extends JwtPayload {
  sub: string;
  type: TokenType;
  role?: UserRole;
}

const ACCESS_TOKEN_EXPIRES_IN = env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'];

const REFRESH_TOKEN_EXPIRES_IN = env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'];

export const generateAccessToken = (userId: string, role: UserRole): string => {
  return jwt.sign({ type: 'access', role }, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    algorithm: 'HS256',
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    subject: userId,
    jwtid: randomUUID(),
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    algorithm: 'HS256',
  });
};

const verifyToken = (token: string, secret: string, expectedType: TokenType): AuthTokenPayload => {
  const decoded = jwt.verify(token, secret, {
    algorithms: ['HS256'],
  });

  if (
    typeof decoded === 'string' ||
    typeof decoded.sub !== 'string' ||
    decoded.type !== expectedType
  ) {
    throw new Error('Invalid token');
  }

  // Validate the role only for access tokens.
  if (
    expectedType === 'access' &&
    decoded.role !== 'DEVELOPER' &&
    decoded.role !== 'ADMINISTRATOR'
  ) {
    throw new Error('Invalid access token role');
  }

  return decoded as AuthTokenPayload;
};
export const verifyAccessToken = (token: string): AuthTokenPayload & { role: UserRole } => {
  return verifyToken(token, env.JWT_ACCESS_SECRET, 'access') as AuthTokenPayload & {
    role: UserRole;
  };
};
export const verifyRefreshToken = (token: string): AuthTokenPayload => {
  return verifyToken(token, env.JWT_REFRESH_SECRET, 'refresh');
};

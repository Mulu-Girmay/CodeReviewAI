import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../../config/environment.js';

type TokenType = 'access' | 'refresh';

interface AuthTokenPayload extends JwtPayload {
  sub: string;
  type: TokenType;
}

const ACCESS_TOKEN_EXPIRES_IN = env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'];

const REFRESH_TOKEN_EXPIRES_IN = env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'];

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ type: 'access' }, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    algorithm: 'HS256',
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    subject: userId,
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

  return decoded as AuthTokenPayload;
};

export const verifyAccessToken = (token: string): AuthTokenPayload => {
  return verifyToken(token, env.JWT_ACCESS_SECRET, 'access');
};

export const verifyRefreshToken = (token: string): AuthTokenPayload => {
  return verifyToken(token, env.JWT_REFRESH_SECRET, 'refresh');
};

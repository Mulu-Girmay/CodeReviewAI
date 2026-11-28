import { describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';

import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../src/modules/auth/auth.token.js';

import { env } from '../../src/config/environment.js';
import { getVerificationTokenExpiry } from '../../src/modules/auth/auth.verification-token.js';

describe('Auth Token Service', () => {
  const userId = 'user-123';
  const userRole = 'DEVELOPER';

  it('expires verification tokens after 15 minutes', () => {
    const before = Date.now();
    const expiresAt = getVerificationTokenExpiry().getTime();
    const after = Date.now();

    expect(expiresAt).toBeGreaterThanOrEqual(before + 15 * 60 * 1000);
    expect(expiresAt).toBeLessThanOrEqual(after + 15 * 60 * 1000);
  });

  describe('Access token', () => {
    it('should generate and verify an access token', () => {
      const token = generateAccessToken(userId, userRole);

      const payload = verifyAccessToken(token);

      expect(payload.sub).toBe(userId);
      expect(payload.type).toBe('access');
      expect(payload.authTokenVersion).toBe(0);
    });

    it('should reject an expired access token', () => {
      const expiredToken = jwt.sign({ type: 'access' }, env.JWT_ACCESS_SECRET, {
        subject: userId,
        expiresIn: '-1s',
        algorithm: 'HS256',
      });

      expect(() => verifyAccessToken(expiredToken)).toThrow();
    });
  });

  describe('Refresh token', () => {
    it('should generate and verify a refresh token', () => {
      const token = generateRefreshToken(userId);

      const payload = verifyRefreshToken(token);

      expect(payload.sub).toBe(userId);
      expect(payload.type).toBe('refresh');
      expect(payload.authTokenVersion).toBe(0);
    });
  });

  describe('Token security', () => {
    it('should reject a refresh token used as an access token', () => {
      const refreshToken = generateRefreshToken(userId);

      expect(() => verifyAccessToken(refreshToken)).toThrow();
    });

    it('should reject an access token used as a refresh token', () => {
      const accessToken = generateAccessToken(userId, userRole);

      expect(() => verifyRefreshToken(accessToken)).toThrow();
    });

    it('should reject a token with an invalid signature', () => {
      const token = jwt.sign({ type: 'access' }, 'some-different-secret-that-is-not-correct', {
        subject: userId,
        expiresIn: '15m',
      });

      expect(() => verifyAccessToken(token)).toThrow();
    });
  });
});

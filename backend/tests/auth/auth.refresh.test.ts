import { beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { logoutUser } from '../../src/modules/auth/auth.service.js';
const {
  findRefreshTokenByHashMock,
  rotateRefreshTokenMock,
  revokeRefreshTokenFamilyMock,
  findUserByIdMock,
} = vi.hoisted(() => ({
  findRefreshTokenByHashMock: vi.fn(),
  rotateRefreshTokenMock: vi.fn(),
  revokeRefreshTokenFamilyMock: vi.fn(),
  findUserByIdMock: vi.fn(),
}));

vi.mock('../../src/modules/auth/auth.repository.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/modules/auth/auth.repository.js')>();

  return {
    ...actual,
    findRefreshTokenByHash: findRefreshTokenByHashMock,
    rotateRefreshToken: rotateRefreshTokenMock,
    revokeRefreshTokenFamily: revokeRefreshTokenFamilyMock,
    findUserById: findUserByIdMock,
  };
});

import { generateRefreshToken, verifyAccessToken } from '../../src/modules/auth/auth.token.js';
import { hashRefreshToken } from '../../src/modules/auth/auth.crypto.js';
import { refreshUserTokens } from '../../src/modules/auth/auth.service.js';

const userId = 'user-123';
const familyId = randomUUID();

let refreshToken: string;
let storedToken: {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
};

describe('Refresh Token Service', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    refreshToken = generateRefreshToken(userId);

    storedToken = {
      id: 'refresh-token-123',
      userId,
      tokenHash: hashRefreshToken(refreshToken),
      familyId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      revokedAt: null,
    };

    findRefreshTokenByHashMock.mockResolvedValue(storedToken);
    rotateRefreshTokenMock.mockResolvedValue({});
    revokeRefreshTokenFamilyMock.mockResolvedValue({ count: 1 });
    findUserByIdMock.mockResolvedValue({
      id: userId,
      status: 'ACTIVE',
      role: 'DEVELOPER',
      authTokenVersion: 0,
    });
  });

  it('should rotate a valid refresh token', async () => {
    const result = await refreshUserTokens({ refreshToken });

    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();
    expect(result.refreshToken).not.toBe(refreshToken);

    expect(findRefreshTokenByHashMock).toHaveBeenCalledWith(hashRefreshToken(refreshToken));

    expect(rotateRefreshTokenMock).toHaveBeenCalledOnce();

    const accessPayload = verifyAccessToken(result.accessToken);
    expect(accessPayload.sub).toBe(userId);
    expect(accessPayload.authTokenVersion).toBe(0);
  });
  it('should reject an invalid refresh token', async () => {
    await expect(refreshUserTokens({ refreshToken: 'invalid-token' })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(findRefreshTokenByHashMock).not.toHaveBeenCalled();
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
  });
  it('should reject a valid refresh token that is not stored in the database', async () => {
    findRefreshTokenByHashMock.mockResolvedValueOnce(null);

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(findRefreshTokenByHashMock).toHaveBeenCalledOnce();
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
    expect(revokeRefreshTokenFamilyMock).not.toHaveBeenCalled();
  });
  it('should revoke the token family when a revoked token is reused', async () => {
    const revokedToken = {
      ...storedToken,
      revokedAt: new Date(),
    };

    findRefreshTokenByHashMock.mockResolvedValueOnce(revokedToken);

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(revokeRefreshTokenFamilyMock).toHaveBeenCalledWith(familyId);
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
  });
  it('should reject an expired stored refresh token', async () => {
    const expiredToken = {
      ...storedToken,
      expiresAt: new Date(Date.now() - 60 * 1000),
    };

    findRefreshTokenByHashMock.mockResolvedValueOnce(expiredToken);

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(findRefreshTokenByHashMock).toHaveBeenCalledOnce();
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
    expect(revokeRefreshTokenFamilyMock).not.toHaveBeenCalled();
  });
  it('should reject a refresh token when the user IDs do not match', async () => {
    const mismatchedToken = {
      ...storedToken,
      userId: 'another-user-456',
    };

    findRefreshTokenByHashMock.mockResolvedValueOnce(mismatchedToken);

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
    expect(revokeRefreshTokenFamilyMock).not.toHaveBeenCalled();
  });
  it('should reject refresh when the user account is disabled', async () => {
    findUserByIdMock.mockResolvedValueOnce({
      id: userId,
      status: 'DISABLED',
    });

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(revokeRefreshTokenFamilyMock).toHaveBeenCalledWith(familyId);
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
  });
  it('should reject refresh tokens issued before a password reset', async () => {
    findUserByIdMock.mockResolvedValueOnce({
      id: userId,
      status: 'ACTIVE',
      role: 'DEVELOPER',
      authTokenVersion: 1,
    });

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid or expired refresh token',
    });

    expect(revokeRefreshTokenFamilyMock).toHaveBeenCalledWith(familyId);
    expect(rotateRefreshTokenMock).not.toHaveBeenCalled();
  });
  it('should reject rotation when another request has already rotated the token', async () => {
    rotateRefreshTokenMock.mockResolvedValueOnce(null);

    await expect(refreshUserTokens({ refreshToken })).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(rotateRefreshTokenMock).toHaveBeenCalledOnce();

    expect(revokeRefreshTokenFamilyMock).toHaveBeenCalledWith(familyId);
  });
  it('should revoke the refresh token family during logout', async () => {
    await logoutUser({ refreshToken });

    expect(findRefreshTokenByHashMock).toHaveBeenCalledWith(hashRefreshToken(refreshToken));

    expect(revokeRefreshTokenFamilyMock).toHaveBeenCalledWith(familyId);
  });
  it('should complete logout without database lookup for an invalid token', async () => {
    await expect(logoutUser({ refreshToken: 'invalid-token' })).resolves.toBeUndefined();

    expect(findRefreshTokenByHashMock).not.toHaveBeenCalled();
    expect(revokeRefreshTokenFamilyMock).not.toHaveBeenCalled();
  });
  it('should complete logout when the refresh token is not stored', async () => {
    findRefreshTokenByHashMock.mockResolvedValueOnce(null);

    await expect(logoutUser({ refreshToken })).resolves.toBeUndefined();

    expect(revokeRefreshTokenFamilyMock).not.toHaveBeenCalled();
  });
});

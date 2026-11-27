import { describe, expect, it } from 'vitest';
import { hashRefreshToken } from '../../src/modules/auth/auth.crypto.js';

describe('Auth Crypto', () => {
  it('should hash a refresh token', () => {
    const hash = hashRefreshToken('refresh-token-123');

    expect(hash).not.toBe('refresh-token-123');
    expect(hash).toHaveLength(64);
  });

  it('should generate the same hash for the same token', () => {
    const firstHash = hashRefreshToken('refresh-token-123');
    const secondHash = hashRefreshToken('refresh-token-123');

    expect(firstHash).toBe(secondHash);
  });

  it('should generate different hashes for different tokens', () => {
    const firstHash = hashRefreshToken('refresh-token-123');
    const secondHash = hashRefreshToken('refresh-token-456');

    expect(firstHash).not.toBe(secondHash);
  });
});

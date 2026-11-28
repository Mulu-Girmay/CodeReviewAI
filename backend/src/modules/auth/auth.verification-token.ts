import { createHash, randomBytes } from 'node:crypto';

export const generateVerificationToken = (): string => {
  // Generate a random 32-byte buffer
  const buffer = randomBytes(32);
  // Convert the buffer to a hexadecimal string
  return buffer.toString('hex');
};
export const hashVerificationToken = (token: string): string => {
  const hashedToken = createHash('sha256').update(token).digest('hex');
  return hashedToken;
};

export const getVerificationTokenExpiry = (): Date => {
  return new Date(Date.now() + 15 * 60 * 1000);
};

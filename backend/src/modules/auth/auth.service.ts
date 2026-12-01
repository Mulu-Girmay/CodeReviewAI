import argon2 from 'argon2';
import { randomBytes, randomUUID } from 'node:crypto';
import { Prisma } from '../../generated/prisma/client.js';
import { findUserById } from './auth.repository.js';
import { AppError } from '../../common/errors/app-error.js';
import {
  consumePasswordResetToken,
  createUser,
  findUserByEmail,
  findUserByPasswordResetToken,
  updatePasswordResetToken,
} from './auth.repository.js';
import { generateAccessToken, generateRefreshToken } from './auth.token.js';
import type { UserRole } from './auth.token.js';
import { hashRefreshToken } from './auth.crypto.js';
import { createRefreshToken } from './auth.repository.js';
import { verifyRefreshToken } from './auth.token.js';
import type { LoginInput } from './auth.validation.js';
import type { RegisterInput } from './auth.validation.js';
import {
  generateVerificationToken,
  hashVerificationToken,
  getVerificationTokenExpiry,
} from './auth.verification-token.js';
import { emailService } from '../../infrastructure/email/email.js';
import { createPasswordResetEmail, createVerificationEmail } from './auth.email.js';

import { updateVerificationToken } from './auth.repository.js';

import { env } from '../../config/environment.js';
import logger from '../../infrastructure/logger/winston.js';
import {
  findRefreshTokenByHash,
  rotateRefreshToken,
  revokeRefreshTokenFamily,
} from './auth.repository.js';
import { findUserByVerificationToken, verifyUserEmail } from './auth.repository.js';

import type { RefreshInput } from './auth.validation.js';
import type { ForgotPasswordInput, ResetPasswordInput } from './auth.validation.js';
import {
  generatePasswordResetToken,
  getPasswordResetTokenExpiry,
  hashPasswordResetToken,
} from './auth.password-reset-token.js';

let dummyPasswordHashPromise: Promise<string> | undefined;

const getDummyPasswordHash = (): Promise<string> => {
  dummyPasswordHashPromise ??= argon2.hash(randomBytes(32).toString('hex'));
  return dummyPasswordHashPromise;
};

const registerAccount = async (
  input: RegisterInput,
  options: { role: UserRole; mustChangePassword: boolean },
) => {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await argon2.hash(input.password);

  // Generate verification token
  const verificationToken = generateVerificationToken();

  // Hash token for database storage
  const verificationTokenHash = hashVerificationToken(verificationToken);

  // Calculate expiration
  const verificationTokenExpiresAt = getVerificationTokenExpiry();

  try {
    // Create user with verification information
    const user = await createUser({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      verificationTokenHash,
      verificationTokenExpiresAt,
      role: options.role,
      mustChangePassword: options.mustChangePassword,
    });

    // Construct frontend verification URL
    const verificationUrl = new URL('/verify-email', env.FRONTEND_URL);
    verificationUrl.searchParams.set('token', verificationToken);

    // Prepare email
    const emailContent = createVerificationEmail(
      verificationUrl.toString(),
      options.mustChangePassword,
    );

    // Send verification email
    await emailService.sendEmail({
      to: user.email,
      ...emailContent,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      message: options.mustChangePassword
        ? 'Account created. Verify your email, then use the temporary password to set a new password.'
        : 'Registration successful. Please check your email to verify your account.',
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError('Email is already registered', 409);
    }

    throw error;
  }
};

export const registerUser = (input: RegisterInput) =>
  registerAccount(input, { role: 'DEVELOPER', mustChangePassword: false });

export const registerUserByAdministrator = (input: RegisterInput & { role: UserRole }) =>
  registerAccount(input, { role: input.role, mustChangePassword: true });

export const loginUser = async (input: LoginInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await findUserByEmail(normalizedEmail);

  const passwordHash = user?.passwordHash ?? (await getDummyPasswordHash());
  const isPasswordValid = await argon2.verify(passwordHash, input.password);

  if (!user || user.status !== 'ACTIVE' || !isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = generateAccessToken(user.id, user.role, user.authTokenVersion);
  const refreshToken = generateRefreshToken(user.id, user.authTokenVersion);

  const refreshTokenPayload = verifyRefreshToken(refreshToken);

  const tokenHash = hashRefreshToken(refreshToken);

  const familyId = randomUUID();

  await createRefreshToken({
    userId: user.id,
    tokenHash,
    familyId,
    expiresAt: new Date(refreshTokenPayload.exp! * 1000),
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    },
    tokens: {
      accessToken,
      refreshToken,
    },
  };
};

export const refreshUserTokens = async (input: RefreshInput) => {
  let payload;

  try {
    payload = verifyRefreshToken(input.refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const tokenHash = hashRefreshToken(input.refreshToken);

  const storedToken = await findRefreshTokenByHash(tokenHash);

  if (!storedToken) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  if (storedToken.revokedAt) {
    await revokeRefreshTokenFamily(storedToken.familyId);

    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  if (storedToken.userId !== payload.sub) {
    throw new AppError('Invalid refresh token', 401);
  }
  const user = await findUserById(storedToken.userId);

  if (!user || user.status !== 'ACTIVE') {
    await revokeRefreshTokenFamily(storedToken.familyId);

    throw new AppError('Account is not active', 401);
  }
  if (user.authTokenVersion !== payload.authTokenVersion) {
    await revokeRefreshTokenFamily(storedToken.familyId);

    throw new AppError('Invalid or expired refresh token', 401);
  }
  const newRefreshToken = generateRefreshToken(storedToken.userId, user.authTokenVersion);
  const newPayload = verifyRefreshToken(newRefreshToken);

  const newTokenHash = hashRefreshToken(newRefreshToken);

  const rotatedToken = await rotateRefreshToken({
    oldTokenId: storedToken.id,
    newTokenHash,
    familyId: storedToken.familyId,
    userId: storedToken.userId,
    expiresAt: new Date(newPayload.exp! * 1000),
  });

  if (!rotatedToken) {
    await revokeRefreshTokenFamily(storedToken.familyId);

    throw new AppError('Refresh token reuse detected. Please log in again.', 401);
  }

  const accessToken = generateAccessToken(storedToken.userId, user.role, user.authTokenVersion);

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

export const logoutUser = async (input: RefreshInput): Promise<void> => {
  let payload;

  try {
    payload = verifyRefreshToken(input.refreshToken);
  } catch {
    // An invalid or expired token cannot identify a session to revoke.
    return;
  }

  const tokenHash = hashRefreshToken(input.refreshToken);
  const storedToken = await findRefreshTokenByHash(tokenHash);

  if (!storedToken || storedToken.userId !== payload.sub) {
    return;
  }

  await revokeRefreshTokenFamily(storedToken.familyId);
};
export const verifyEmail = async (token: string) => {
  // Step 1: Hash the original token
  const tokenHash = hashVerificationToken(token);

  // Step 2: Find a user with a matching, unexpired token
  const user = await findUserByVerificationToken(tokenHash);

  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  // Step 3: Atomically activate the account and consume the token
  const result = await verifyUserEmail(user.id, tokenHash);

  // Step 4: Check whether the update succeeded
  if (result.count === 0) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  return {
    message: user.mustChangePassword
      ? 'Email verified. Sign in with your temporary password to set a new password before continuing.'
      : 'Email verified successfully',
  };
};
export const resendVerificationEmail = async (email: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await findUserByEmail(normalizedEmail);

  const response = {
    message: 'If an eligible account exists, a verification email will be sent.',
  };

  if (!user || user.status !== 'PENDING_VERIFICATION') {
    return response;
  }

  const verificationToken = generateVerificationToken();
  const tokenHash = hashVerificationToken(verificationToken);
  const expiresAt = getVerificationTokenExpiry();

  const result = await updateVerificationToken(user.id, tokenHash, expiresAt);

  if (result.count === 0) {
    return response;
  }

  const verificationUrl = new URL('/verify-email', env.FRONTEND_URL);
  verificationUrl.searchParams.set('token', verificationToken);

  const emailContent = createVerificationEmail(verificationUrl.toString());

  await emailService.sendEmail({
    to: user.email,
    ...emailContent,
  });

  return response;
};

export const requestPasswordReset = async (input: ForgotPasswordInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();
  const response = {
    message: 'If an eligible account exists, a password reset email will be sent.',
  };
  const resetToken = generatePasswordResetToken();
  const tokenHash = hashPasswordResetToken(resetToken);
  const expiresAt = getPasswordResetTokenExpiry();
  const user = await findUserByEmail(normalizedEmail);
  const result = await updatePasswordResetToken(user?.id ?? randomUUID(), tokenHash, expiresAt);

  if (!user || user.status !== 'ACTIVE' || result.count === 0) {
    return response;
  }

  const resetUrl = new URL('/reset-password', env.FRONTEND_URL);
  resetUrl.searchParams.set('token', resetToken);

  void emailService
    .sendEmail({
      to: user.email,
      ...createPasswordResetEmail(resetUrl.toString()),
    })
    .catch((error: unknown) => {
      logger.error('Failed to send password reset email', {
        userId: user.id,
        error: error instanceof Error ? error.message : 'Unknown email error',
      });
    });

  return response;
};

export const resetUserPassword = async (input: ResetPasswordInput) => {
  const tokenHash = hashPasswordResetToken(input.token);
  const user = await findUserByPasswordResetToken(tokenHash);

  if (!user) {
    throw new AppError('Invalid or expired password reset token', 400);
  }

  const passwordHash = await argon2.hash(input.password);
  const result = await consumePasswordResetToken(user.id, tokenHash, passwordHash);

  if (result.count === 0) {
    throw new AppError('Invalid or expired password reset token', 400);
  }

  return {
    message: 'Password has been reset successfully',
  };
};

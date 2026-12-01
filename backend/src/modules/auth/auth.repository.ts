import { prisma } from '../../infrastructure/database/db.js';

import type { RegisterInput } from './auth.validation.js';

export const findUserByEmail = async (email: string) => {
  return prisma.user.findFirst({
    where: { email },
  });
};

export const createUser = async (
  input: Pick<RegisterInput, 'name' | 'email'> & {
    passwordHash: string;
    verificationTokenHash: string;
    verificationTokenExpiresAt: Date;
    role: 'DEVELOPER' | 'ADMINISTRATOR';
    mustChangePassword: boolean;
  },
) => {
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role,
      status: 'PENDING_VERIFICATION',
      mustChangePassword: input.mustChangePassword,
      emailVerificationTokenHash: input.verificationTokenHash,
      emailVerificationExpiresAt: input.verificationTokenExpiresAt,
    },
  });
};

export const createRefreshToken = async (input: {
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
}) => {
  return prisma.refreshToken.create({
    data: {
      userId: input.userId,
      tokenHash: input.tokenHash,
      familyId: input.familyId,
      expiresAt: input.expiresAt,
    },
  });
};
export const findRefreshTokenByHash = async (tokenHash: string) => {
  return prisma.refreshToken.findUnique({
    where: { tokenHash },
  });
};
export const rotateRefreshToken = async (input: {
  oldTokenId: string;
  newTokenHash: string;
  familyId: string;
  userId: string;
  expiresAt: Date;
}) => {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.refreshToken.updateMany({
      where: {
        id: input.oldTokenId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    // Another request may already have rotated this token.
    if (updated.count !== 1) {
      return null;
    }

    const newToken = await tx.refreshToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.newTokenHash,
        familyId: input.familyId,
        expiresAt: input.expiresAt,
      },
    });

    await tx.refreshToken.update({
      where: { id: input.oldTokenId },
      data: { replacedById: newToken.id },
    });

    return newToken;
  });
};

export const revokeRefreshTokenFamily = async (familyId: string) => {
  return prisma.refreshToken.updateMany({
    where: {
      familyId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
export const findUserById = async (userId: string) => {
  return prisma.user.findUnique({
    where: { id: userId },
  });
};
export const saveVerificationToken = async (userId: string, tokenHash: string, expiresAt: Date) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: expiresAt,
    },
  });
};
export const findUserByVerificationToken = async (tokenHash: string) => {
  return prisma.user.findFirst({
    where: { emailVerificationTokenHash: tokenHash },
  });
};
export const verifyUserEmail = async (userId: string, tokenHash: string) => {
  return prisma.user.updateMany({
    where: {
      id: userId,
      status: 'PENDING_VERIFICATION',
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: {
        gt: new Date(),
      },
    },
    data: {
      emailVerifiedAt: new Date(),
      status: 'ACTIVE',
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
    },
  });
};

export const updateVerificationToken = async (
  userId: string,
  tokenHash: string,
  expiresAt: Date,
) => {
  return prisma.user.updateMany({
    where: {
      id: userId,
      status: 'PENDING_VERIFICATION',
    },
    data: {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: expiresAt,
    },
  });
};

export const updatePasswordResetToken = async (
  userId: string,
  tokenHash: string,
  expiresAt: Date,
) => {
  return prisma.user.updateMany({
    where: {
      id: userId,
      status: 'ACTIVE',
    },
    data: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    },
  });
};

export const findUserByPasswordResetToken = async (tokenHash: string) => {
  return prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      status: 'ACTIVE',
    },
  });
};

export const consumePasswordResetToken = async (
  userId: string,
  tokenHash: string,
  passwordHash: string,
) => {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.user.updateMany({
      where: {
        id: userId,
        status: 'ACTIVE',
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: {
          gt: new Date(),
        },
      },
      data: {
        passwordHash,
        mustChangePassword: false,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        authTokenVersion: {
          increment: 1,
        },
      },
    });

    if (updated.count === 1) {
      await tx.refreshToken.updateMany({
        where: {
          userId,
          revokedAt: null,
        },
        data: {
          revokedAt: new Date(),
        },
      });
    }

    return updated;
  });
};

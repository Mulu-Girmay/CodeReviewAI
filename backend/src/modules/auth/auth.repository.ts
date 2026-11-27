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
  },
) => {
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: 'DEVELOPER',
      status: 'PENDING_VERIFICATION',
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

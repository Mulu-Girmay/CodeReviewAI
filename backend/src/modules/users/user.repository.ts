import { prisma } from '../../infrastructure/database/db.js';
import { countRecentNonReusedReviews } from '../reviews/review.repository.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { UserRole, UserStatus } from '../../generated/prisma/enums.js';
import type { ListUsersQuery } from './user.validation.js';

const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  mustChangePassword: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
};

const userListSelect = {
  ...userPublicSelect,
  _count: { select: { reviews: true } },
};

export const findUserById = (userId: string) =>
  prisma.user.findUnique({ where: { id: userId }, select: userPublicSelect });

/** Loads today's aggregated usage row for a user, if one exists. */
export const findTodayUsageRecord = (userId: string, date: Date) =>
  prisma.usageRecord.findUnique({
    where: {
      userId_date: { userId, date },
    },
    select: {
      reviewCount: true,
      inputTokens: true,
      outputTokens: true,
    },
  });

/** Shared helper so the users module and review completion agree on "today". */
export const toUsageDate = (): Date => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

export const findUserByIdWithPassword = (userId: string) =>
  prisma.user.findUnique({ where: { id: userId } });

export const findAllUsers = async (query: ListUsersQuery) => {
  const { page, limit, role, status, search } = query;
  const searchIsUserId =
    search !== undefined && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(search);
  const where: Prisma.UserWhereInput = {
    ...(role ? { role: role as UserRole } : {}),
    ...(status ? { status: status as UserStatus } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            ...(searchIsUserId ? [{ id: search }] : []),
          ],
        }
      : {}),
  };

  const [users, total, totalUsers, activeUsers, disabledUsers, totalReviews] =
    await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: userListSelect,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { status: 'DISABLED' } }),
      prisma.review.count(),
    ]);

  return {
    users,
    total,
    page,
    limit,
    stats: { totalUsers, activeUsers, disabledUsers, totalReviews },
  };
};

export const updateUserName = (userId: string, name: string) =>
  prisma.user.update({ where: { id: userId }, data: { name }, select: userPublicSelect });

export const updateUserPassword = (userId: string, passwordHash: string) =>
  prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        mustChangePassword: false,
        authTokenVersion: { increment: 1 },
      },
    });
    await tx.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  });

export const updateUserStatus = (userId: string, status: 'ACTIVE' | 'DISABLED') =>
  prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { status },
      select: userPublicSelect,
    });
    if (status === 'DISABLED') {
      await tx.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return user;
  });

export const deleteUserById = (userId: string) =>
  prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!target) {
      return 'not-found' as const;
    }

    if (target.role === 'ADMINISTRATOR') {
      const administratorCount = await tx.user.count({
        where: { role: 'ADMINISTRATOR' },
      });

      if (administratorCount <= 1) {
        return 'last-administrator' as const;
      }
    }

    await tx.user.delete({ where: { id: userId } });
    return 'deleted' as const;
  });

export const createAuditLog = (input: {
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}) =>
  prisma.auditLog.create({
    data: {
      actorUserId: input.actorUserId,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      metadata: (input.metadata as Prisma.InputJsonValue) ?? Prisma.DbNull,
      ipAddress: input.ipAddress,
    },
  });

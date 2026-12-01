import { prisma } from '../../infrastructure/database/db.js';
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

export const findUserById = (userId: string) =>
  prisma.user.findUnique({ where: { id: userId }, select: userPublicSelect });

export const findUserByIdWithPassword = (userId: string) =>
  prisma.user.findUnique({ where: { id: userId } });

export const findAllUsers = async (query: ListUsersQuery) => {
  const { page, limit, role, status } = query;
  const where = {
    ...(role ? { role: role as UserRole } : {}),
    ...(status ? { status: status as UserStatus } : {}),
  };

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: userPublicSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, limit };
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

export const deleteUserById = (userId: string) => prisma.user.delete({ where: { id: userId } });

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

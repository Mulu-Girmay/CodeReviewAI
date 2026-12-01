import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../infrastructure/database/db.js';
import type { AuditListQuery } from './audit.validation.js';

const auditLogSelect = {
  id: true,
  actorUserId: true,
  action: true,
  resourceType: true,
  resourceId: true,
  metadata: true,
  ipAddress: true,
  createdAt: true,
  actor: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
};

export const findAuditLogs = async (query: AuditListQuery) => {
  const { page, limit, search, action, resourceType, from, to } = query;
  const where: Prisma.AuditLogWhereInput = {};

  if (action) where.action = { contains: action, mode: 'insensitive' };
  if (resourceType) where.resourceType = { contains: resourceType, mode: 'insensitive' };
  if (from || to) {
    where.createdAt = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };
  }
  if (search) {
    where.OR = [
      { action: { contains: search, mode: 'insensitive' } },
      { resourceType: { contains: search, mode: 'insensitive' } },
      { resourceId: { contains: search, mode: 'insensitive' } },
      { ipAddress: { contains: search, mode: 'insensitive' } },
      {
        actor: {
          is: {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      },
    ];
  }

  const [logs, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      select: auditLogSelect,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { logs, total, page, limit };
};

import { findAuditLogs } from './audit.repository.js';
import type { AuditListQuery } from './audit.validation.js';

export const listAuditLogs = async (query: AuditListQuery) => {
  const { logs, total } = await findAuditLogs(query);

  return {
    logs,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

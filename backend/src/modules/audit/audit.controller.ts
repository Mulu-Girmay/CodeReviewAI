import type { RequestHandler } from 'express';
import { listAuditLogs } from './audit.service.js';
import type { AuditListQuery } from './audit.validation.js';

export const listAuditLogsController: RequestHandler = async (req, res, next) => {
  try {
    const data = await listAuditLogs(req.query as unknown as AuditListQuery);
    res.status(200).json({ message: 'Audit logs retrieved successfully', data });
  } catch (error) {
    next(error);
  }
};

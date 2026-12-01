import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { requirePasswordChangeComplete } from '../../middleware/requirePasswordChangeComplete.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { listAuditLogsController } from './audit.controller.js';
import { auditListQuerySchema } from './audit.validation.js';

const auditRouter = Router();

auditRouter.get(
  '/',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(auditListQuerySchema, 'query'),
  listAuditLogsController,
);

export default auditRouter;

import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { requirePasswordChangeComplete } from '../../middleware/requirePasswordChangeComplete.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  changePasswordController,
  createUserController,
  deleteUserController,
  getProfileController,
  getUsageController,
  getUserController,
  listUsersController,
  updateProfileController,
  updateUserStatusController,
} from './user.controller.js';
import {
  changePasswordSchema,
  createUserSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserStatusSchema,
  userIdParamsSchema,
} from './user.validation.js';

const userRouter = Router();

// Current user routes
userRouter.get('/me', authenticate, getProfileController);

userRouter.get('/me/usage', authenticate, getUsageController);

userRouter.patch(
  '/me',
  authenticate,
  requirePasswordChangeComplete,
  validateRequest(updateProfileSchema),
  updateProfileController,
);

userRouter.patch(
  '/me/password',
  authenticate,
  validateRequest(changePasswordSchema),
  changePasswordController,
);

// Admin routes
userRouter.post(
  '/',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(createUserSchema),
  createUserController,
);

userRouter.get(
  '/',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(listUsersQuerySchema, 'query'),
  listUsersController,
);

userRouter.get(
  '/:userId',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  getUserController,
);

userRouter.patch(
  '/:userId',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  validateRequest(updateProfileSchema),
  updateProfileController,
);

userRouter.patch(
  '/:userId/status',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  validateRequest(updateUserStatusSchema),
  updateUserStatusController,
);

userRouter.delete(
  '/:userId',
  authenticate,
  requirePasswordChangeComplete,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  deleteUserController,
);

export default userRouter;

import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  changePasswordController,
  deleteUserController,
  getProfileController,
  getUserController,
  listUsersController,
  updateProfileController,
  updateUserStatusController,
} from './user.controller.js';
import {
  changePasswordSchema,
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserStatusSchema,
  userIdParamsSchema,
} from './user.validation.js';

const userRouter = Router();

// Current user routes
userRouter.get('/me', authenticate, getProfileController);

userRouter.patch(
  '/me',
  authenticate,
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
userRouter.get(
  '/',
  authenticate,
  authorize('ADMINISTRATOR'),
  validateRequest(listUsersQuerySchema, 'query'),
  listUsersController,
);

userRouter.get(
  '/:userId',
  authenticate,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  getUserController,
);

userRouter.patch(
  '/:userId',
  authenticate,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  validateRequest(updateProfileSchema),
  updateProfileController,
);

userRouter.patch(
  '/:userId/status',
  authenticate,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  validateRequest(updateUserStatusSchema),
  updateUserStatusController,
);

userRouter.delete(
  '/:userId',
  authenticate,
  authorize('ADMINISTRATOR'),
  validateRequest(userIdParamsSchema, 'params'),
  deleteUserController,
);

export default userRouter;

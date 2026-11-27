import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import {
  forgotPasswordSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from './auth.validation.js';
import {
  forgotPasswordController,
  logout,
  register,
  resetPasswordController,
  verifyEmailController,
} from './auth.controller.js';
import { login } from './auth.controller.js';
import { loginSchema } from './auth.validation.js';
import { refresh } from './auth.controller.js';
import { refreshSchema } from './auth.validation.js';
import { resendVerificationController } from './auth.controller.js';
const authRouter = Router();

// Registration endpoint
authRouter.post('/register', validateRequest(registerSchema), register);
authRouter.post('/login', validateRequest(loginSchema), login);
authRouter.post('/logout', validateRequest(refreshSchema), logout);
authRouter.post('/refresh', validateRequest(refreshSchema), refresh);
authRouter.post('/verify-email', validateRequest(verifyEmailSchema), verifyEmailController);
authRouter.post(
  '/forgot-password',
  validateRequest(forgotPasswordSchema),
  forgotPasswordController,
);
authRouter.post('/reset-password', validateRequest(resetPasswordSchema), resetPasswordController);
authRouter.post(
  '/resend-verification',
  validateRequest(resendVerificationSchema),
  resendVerificationController,
);
export default authRouter;

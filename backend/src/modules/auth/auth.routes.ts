import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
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

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const emailDeliveryRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const resetPasswordRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

// Registration endpoint
authRouter.post('/register', emailDeliveryRateLimit, validateRequest(registerSchema), register);
authRouter.post('/login', loginRateLimit, validateRequest(loginSchema), login);
authRouter.post('/logout', validateRequest(refreshSchema), logout);
authRouter.post('/refresh', validateRequest(refreshSchema), refresh);
authRouter.post('/verify-email', validateRequest(verifyEmailSchema), verifyEmailController);
authRouter.post(
  '/forgot-password',
  emailDeliveryRateLimit,
  validateRequest(forgotPasswordSchema),
  forgotPasswordController,
);
authRouter.post(
  '/reset-password',
  resetPasswordRateLimit,
  validateRequest(resetPasswordSchema),
  resetPasswordController,
);
authRouter.post(
  '/resend-verification',
  emailDeliveryRateLimit,
  validateRequest(resendVerificationSchema),
  resendVerificationController,
);
export default authRouter;

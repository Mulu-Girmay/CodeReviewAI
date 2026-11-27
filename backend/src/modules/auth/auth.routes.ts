import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { registerSchema, verifyEmailSchema } from './auth.validation.js';
import { logout, register, verifyEmailController } from './auth.controller.js';
import { login } from './auth.controller.js';
import { loginSchema } from './auth.validation.js';
import { refresh } from './auth.controller.js';
import { refreshSchema } from './auth.validation.js';

const authRouter = Router();

// Registration endpoint
authRouter.post('/register', validateRequest(registerSchema), register);
authRouter.post('/login', validateRequest(loginSchema), login);
authRouter.post('/logout', validateRequest(refreshSchema), logout);
authRouter.post('/refresh', validateRequest(refreshSchema), refresh);
authRouter.post('/verify-email', validateRequest(verifyEmailSchema), verifyEmailController);
export default authRouter;

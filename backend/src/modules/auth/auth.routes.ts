import { Router } from 'express';
import { validateRequest } from '../../middleware/validateRequest.js';
import { registerSchema } from './auth.validation.js';
import { register } from './auth.controller.js';

const authRouter = Router();

// Registration endpoint
authRouter.post('/register', validateRequest(registerSchema), register);
export default authRouter;

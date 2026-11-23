import type { RequestHandler } from 'express';

import type { RegisterInput } from './auth.validation.js';
import { registerUser } from './auth.service.js';

export const register: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as RegisterInput;

    const user = await registerUser(input);

    res.status(201).json({
      message: 'Registration successful',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

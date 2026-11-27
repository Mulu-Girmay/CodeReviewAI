import type { NextFunction, RequestHandler } from 'express';
import type { Request, Response } from 'express';
import type { RefreshInput } from './auth.validation.js';
import type { RegisterInput } from './auth.validation.js';
import { logoutUser, registerUser, resendVerificationEmail } from './auth.service.js';
import { refreshUserTokens } from './auth.service.js';
import { verifyEmail } from './auth.service.js';
import { requestPasswordReset, resetUserPassword } from './auth.service.js';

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
import type { LoginInput } from './auth.validation.js';
import { loginUser } from './auth.service.js';

export const login: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as LoginInput;
    const result = await loginUser(input);

    res.status(200).json({
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    const input = req.body as RefreshInput;
    const tokens = await refreshUserTokens(input);

    res.status(200).json({
      message: 'Tokens refreshed successfully',
      data: tokens,
    });
  } catch (error) {
    next(error);
  }
};
export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await logoutUser(req.body as RefreshInput);

    res.status(200).json({
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};
export const verifyEmailController: RequestHandler = async (req, res, next) => {
  try {
    const result = await verifyEmail(req.body.token);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const resendVerificationController: RequestHandler = async (req, res, next) => {
  try {
    const result = await resendVerificationEmail(req.body.email);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const forgotPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const result = await requestPasswordReset(req.body);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const resetPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const result = await resetUserPassword(req.body);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

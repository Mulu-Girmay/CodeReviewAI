import type { RequestHandler } from 'express';
import { AppError } from '../../common/errors/app-error.js';
import {
  changePassword,
  createUserByAdministrator,
  deleteUser,
  getProfile,
  getTodayUsage,
  getUserById,
  listUsers,
  setUserStatus,
  updateProfile,
} from './user.service.js';
import type {
  ChangePasswordInput,
  CreateUserInput,
  ListUsersQuery,
  UpdateProfileInput,
  UpdateUserStatusInput,
} from './user.validation.js';

export const createUserController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const data = await createUserByAdministrator(req.user, req.body as CreateUserInput, req.ip);
    res.status(201).json({ message: 'User created; verification email sent', data });
  } catch (error) {
    next(error);
  }
};

export const getProfileController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const data = await getProfile(req.user.id);
    res.status(200).json({ message: 'Profile retrieved successfully', data });
  } catch (error) {
    next(error);
  }
};

export const getUsageController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const data = await getTodayUsage(req.user.id);
    res.status(200).json({ message: 'Usage retrieved successfully', data });
  } catch (error) {
    next(error);
  }
};

export const updateProfileController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const targetUserId = (req.params.userId as string | undefined) ?? req.user.id;
    const data = await updateProfile(
      req.user,
      targetUserId,
      req.body as UpdateProfileInput,
      req.ip,
    );
    res.status(200).json({ message: 'Profile updated successfully', data });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    await changePassword(req.user.id, req.body as ChangePasswordInput, req.ip);
    res.status(200).json({ message: 'Password changed successfully', data: null });
  } catch (error) {
    next(error);
  }
};

export const listUsersController: RequestHandler = async (req, res, next) => {
  try {
    const data = await listUsers(req.query as unknown as ListUsersQuery);
    res.status(200).json({ message: 'Users retrieved successfully', data });
  } catch (error) {
    next(error);
  }
};

export const getUserController: RequestHandler = async (req, res, next) => {
  try {
    const data = await getUserById(req.params.userId as string);
    res.status(200).json({ message: 'User retrieved successfully', data });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatusController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    const data = await setUserStatus(
      req.user,
      req.params.userId as string,
      req.body as UpdateUserStatusInput,
      req.ip,
    );
    res.status(200).json({ message: 'User status updated successfully', data });
  } catch (error) {
    next(error);
  }
};

export const deleteUserController: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError('Authentication required', 401);
    await deleteUser(req.user, req.params.userId as string, req.ip);
    res.status(200).json({ message: 'User deleted successfully', data: null });
  } catch (error) {
    next(error);
  }
};

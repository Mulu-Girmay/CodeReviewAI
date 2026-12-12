import argon2 from 'argon2';
import { AppError } from '../../common/errors/app-error.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { registerUserByAdministrator } from '../auth/auth.service.js';
import {
  findUserById,
  findUserByIdWithPassword,
  findAllUsers,
  updateUserName,
  updateUserPassword,
  updateUserStatus,
  deleteUserById,
  createAuditLog,
} from './user.repository.js';
import type {
  ChangePasswordInput,
  CreateUserInput,
  ListUsersQuery,
  UpdateProfileInput,
  UpdateUserStatusInput,
} from './user.validation.js';

export const createUserByAdministrator = async (
  actor: AuthenticatedUser,
  input: CreateUserInput,
  ipAddress?: string,
) => {
  const user = await registerUserByAdministrator({
    name: input.name,
    email: input.email,
    password: input.temporaryPassword,
    role: input.role,
  });

  await createAuditLog({
    actorUserId: actor.id,
    action: 'USER_CREATED',
    resourceType: 'User',
    resourceId: user.id,
    metadata: { email: user.email, role: user.role },
    ipAddress,
  });

  return user;
};

export const getProfile = async (userId: string) => {
  const user = await findUserById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const updateProfile = async (
  actor: AuthenticatedUser,
  targetUserId: string,
  input: UpdateProfileInput,
  ipAddress?: string,
) => {
  if (actor.role !== 'ADMINISTRATOR' && actor.id !== targetUserId) {
    throw new AppError('Forbidden', 403);
  }

  const existing = await findUserById(targetUserId);
  if (!existing) throw new AppError('User not found', 404);

  const updated = await updateUserName(targetUserId, input.name);

  await createAuditLog({
    actorUserId: actor.id,
    action: 'USER_PROFILE_UPDATED',
    resourceType: 'User',
    resourceId: targetUserId,
    metadata: { name: input.name },
    ipAddress,
  });

  return updated;
};

export const changePassword = async (
  userId: string,
  input: ChangePasswordInput,
  ipAddress?: string,
) => {
  const user = await findUserByIdWithPassword(userId);
  if (!user) throw new AppError('User not found', 404);

  const isValid = await argon2.verify(user.passwordHash, input.currentPassword);
  if (!isValid) throw new AppError('Current password is incorrect', 400);

  const newPasswordHash = await argon2.hash(input.newPassword);
  await updateUserPassword(userId, newPasswordHash);

  await createAuditLog({
    actorUserId: userId,
    action: 'USER_PASSWORD_CHANGED',
    resourceType: 'User',
    resourceId: userId,
    ipAddress,
  });
};

export const listUsers = async (query: ListUsersQuery) => {
  return findAllUsers(query);
};

export const getUserById = async (userId: string) => {
  const user = await findUserById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

export const setUserStatus = async (
  actor: AuthenticatedUser,
  targetUserId: string,
  input: UpdateUserStatusInput,
  ipAddress?: string,
) => {
  if (actor.id === targetUserId) {
    throw new AppError('You cannot change your own status', 403);
  }

  const existing = await findUserById(targetUserId);
  if (!existing) throw new AppError('User not found', 404);

  if (existing.status === input.status) {
    throw new AppError(`User is already ${input.status.toLowerCase()}`, 409);
  }

  const updated = await updateUserStatus(targetUserId, input.status);

  await createAuditLog({
    actorUserId: actor.id,
    action: 'USER_STATUS_UPDATED',
    resourceType: 'User',
    resourceId: targetUserId,
    metadata: { previousStatus: existing.status, newStatus: input.status },
    ipAddress,
  });

  return updated;
};

export const deleteUser = async (
  actor: AuthenticatedUser,
  targetUserId: string,
  ipAddress?: string,
) => {
  if (actor.role !== 'ADMINISTRATOR' && actor.id !== targetUserId) {
    throw new AppError('Forbidden', 403);
  }

  if (actor.id === targetUserId) {
    throw new AppError('You cannot delete your own account', 403);
  }

  const existing = await findUserById(targetUserId);
  if (!existing) throw new AppError('User not found', 404);

  const deleteResult = await deleteUserById(targetUserId);
  if (deleteResult === 'not-found') {
    throw new AppError('User not found', 404);
  }
  if (deleteResult === 'last-administrator') {
    throw new AppError('Cannot delete the last administrator account', 409);
  }

  await createAuditLog({
    actorUserId: actor.id,
    action: 'USER_DELETED',
    resourceType: 'User',
    resourceId: targetUserId,
    metadata: { deletedUserEmail: existing.email, deletedByRole: actor.role },
    ipAddress,
  });
};

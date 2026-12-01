import { z } from 'zod';

export const userIdParamsSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

export type UserIdParams = z.infer<typeof userIdParamsSchema>;

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const createUserSchema = z.object({
  name: updateProfileSchema.shape.name,
  email: z.string().trim().email('Please provide a valid email address').max(254),
  temporaryPassword: z
    .string()
    .min(8, 'Password must contain at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  role: z.enum(['DEVELOPER', 'ADMINISTRATOR']),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .max(128, 'Password cannot exceed 128 characters'),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must differ from current password',
    path: ['newPassword'],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const updateUserStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'DISABLED'], { message: 'Status must be ACTIVE or DISABLED' }),
});

export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  role: z.enum(['DEVELOPER', 'ADMINISTRATOR']).optional(),
  status: z.enum(['PENDING_VERIFICATION', 'ACTIVE', 'DISABLED']).optional(),
  search: z.string().trim().min(1).max(254).optional(),
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;

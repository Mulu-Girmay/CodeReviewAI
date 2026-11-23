import { prisma } from '../../infrastructure/database/db.js';
import type { RegisterInput } from './auth.validation.js';

export const findUserByEmail = async (email: string) => {
  return prisma.user.findFirst({
    where: { email },
  });
};

export const createUser = async (
  input: Pick<RegisterInput, 'name' | 'email'> & {
    passwordHash: string;
  },
) => {
  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: 'DEVELOPER',
      status: 'PENDING_VERIFICATION',
    },
  });
};

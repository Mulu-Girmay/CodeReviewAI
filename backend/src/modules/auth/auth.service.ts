import argon2 from 'argon2';
import { Prisma } from '../../generated/prisma/client.js';

import { AppError } from '../../common/errors/app-error.js';
import { createUser, findUserByEmail } from './auth.repository.js';

import type { RegisterInput } from './auth.validation.js';

export const registerUser = async (input: RegisterInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await argon2.hash(input.password);

  try {
    const user = await createUser({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError('Email is already registered', 409);
    }

    throw error;
  }
};

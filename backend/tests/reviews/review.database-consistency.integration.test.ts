import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';

import {
  FindingCategory,
  FindingSeverity,
  InputType,
  ProgrammingLanguage,
  ProviderRequestStatus,
  UserRole,
  UserStatus,
} from '../../src/generated/prisma/enums.js';
import { prisma } from '../../src/infrastructure/database/db.js';
import { createReview } from '../../src/modules/reviews/review.service.js';

const createdUserIds: string[] = [];

const createUser = async () => {
  const user = await prisma.user.create({
    data: {
      name: 'Review Database Consistency Test',
      email: `review-consistency-${randomUUID()}@example.test`,
      passwordHash: 'test-only-not-a-real-password-hash',
      role: UserRole.DEVELOPER,
      status: UserStatus.ACTIVE,
    },
  });

  createdUserIds.push(user.id);
  return user;
};

afterEach(async () => {
  const userIds = createdUserIds.splice(0);
  if (userIds.length > 0) {
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
});

describe('review database consistency', () => {
  it('rolls back review creation when storing its source fails', async () => {
    const user = await createUser();
    await expect(
      createReview(
        { id: user.id, role: 'DEVELOPER' },
        {
          inputType: InputType.PASTE,
          programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
          sourceCode: `const value = ${String.fromCharCode(0)};`,
        },
      ),
    ).rejects.toThrow();

    const reviews = await prisma.review.findMany({
      where: { userId: user.id },
      select: { id: true },
    });

    expect(reviews).toHaveLength(0);
  });

  it('applies configured cascade and set-null behavior when a review is deleted', async () => {
    const user = await createUser();
    const review = await createReview(
      { id: user.id, role: 'DEVELOPER' },
      {
        inputType: InputType.PASTE,
        programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
        sourceCode: 'const answer = 42;',
      },
    );
    const finding = await prisma.finding.create({
      data: {
        reviewId: review.id,
        category: FindingCategory.BUG,
        severity: FindingSeverity.HIGH,
        title: 'Potential issue',
        description: 'A test finding description',
        explanation: 'A test explanation',
        recommendation: 'Review this code path',
      },
    });
    const providerActivity = await prisma.providerActivity.create({
      data: {
        reviewId: review.id,
        provider: 'test-provider',
        model: 'test-model',
        attemptNumber: 1,
        requestStatus: ProviderRequestStatus.FAILURE,
      },
    });

    await prisma.review.delete({ where: { id: review.id } });

    await expect(
      prisma.reviewSource.findUnique({ where: { reviewId: review.id } }),
    ).resolves.toBeNull();
    await expect(prisma.finding.findUnique({ where: { id: finding.id } })).resolves.toBeNull();
    await expect(
      prisma.reviewStatusHistory.count({ where: { reviewId: review.id } }),
    ).resolves.toBe(0);
    await expect(
      prisma.providerActivity.findUnique({
        where: { id: providerActivity.id },
        select: { reviewId: true },
      }),
    ).resolves.toEqual({ reviewId: null });
  });
});

import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { prisma } from '../../src/infrastructure/database/db.js';
import { InputType, ProgrammingLanguage, ReviewStatus } from '../../src/generated/prisma/enums.js';
import { createReview } from '../../src/modules/reviews/review.service.js';
import {
  findReviewLifecycleState,
  transitionReviewRecord,
} from '../../src/modules/reviews/review.repository.js';

describe('review status lifecycle concurrency', () => {
  it('allows only one simultaneous PROCESSING transition and records it once', async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Lifecycle Concurrency Test',
        email: `lifecycle-${randomUUID()}@example.test`,
        passwordHash: 'test-only-not-a-real-password-hash',
      },
    });

    try {
      const review = await createReview(
        { id: user.id, role: 'DEVELOPER' },
        {
          inputType: InputType.PASTE,
          programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
          sourceCode: 'const answer = 42;',
        },
      );

      expect(review.status).toBe(ReviewStatus.PENDING);

      const observedState = await findReviewLifecycleState(review.id);
      if (!observedState) {
        throw new Error('Review lifecycle state was not found after creation');
      }

      expect(observedState).toEqual({
        status: ReviewStatus.PENDING,
        attemptCount: 0,
        userId: user.id,
      });

      const attempts = await Promise.all([
        transitionReviewRecord({
          reviewId: review.id,
          expectedStatus: observedState.status,
          expectedAttemptCount: observedState.attemptCount,
          newStatus: ReviewStatus.PROCESSING,
          transitionedAt: new Date(),
        }),
        transitionReviewRecord({
          reviewId: review.id,
          expectedStatus: observedState.status,
          expectedAttemptCount: observedState.attemptCount,
          newStatus: ReviewStatus.PROCESSING,
          transitionedAt: new Date(),
        }),
      ]);

      expect(attempts.filter((result) => result === 'updated')).toHaveLength(1);
      expect(attempts.filter((result) => result === 'stale')).toHaveLength(1);

      const [finalState, transitionHistory] = await Promise.all([
        findReviewLifecycleState(review.id),
        prisma.reviewStatusHistory.findMany({
          where: {
            reviewId: review.id,
            previousStatus: ReviewStatus.PENDING,
            newStatus: ReviewStatus.PROCESSING,
          },
        }),
      ]);

      expect(finalState).toEqual({
        status: ReviewStatus.PROCESSING,
        attemptCount: 1,
        userId: user.id,
      });
      expect(transitionHistory).toHaveLength(1);
    } finally {
      await prisma.user.delete({ where: { id: user.id } });
    }
  });
});

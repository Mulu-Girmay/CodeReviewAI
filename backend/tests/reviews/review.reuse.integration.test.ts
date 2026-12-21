import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { prisma } from '../../src/infrastructure/database/db.js';
import { InputType, ProgrammingLanguage, ReviewStatus } from '../../src/generated/prisma/enums.js';
import { PROMPT_VERSION } from '../../src/modules/reviews/review-ai.service.js';
import {
  completeReview,
  createReview,
  transitionReviewStatus,
} from '../../src/modules/reviews/review.service.js';

const createUser = () =>
  prisma.user.create({
    data: {
      name: 'Review Reuse Test',
      email: `review-reuse-${randomUUID()}@example.test`,
      passwordHash: 'test-only-not-a-real-password-hash',
    },
  });

describe('review reuse by content hash', () => {
  it('copies the earlier completed result for the same user without reprocessing', async () => {
    const user = await createUser();
    const sourceCode = `const shared = ${randomUUID()};\nconsole.log(shared);`;

    try {
      const original = await createReview(
        { id: user.id, role: 'DEVELOPER' },
        {
          inputType: InputType.PASTE,
          programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
          sourceCode,
        },
      );

      await transitionReviewStatus({
        reviewId: original.id,
        newStatus: ReviewStatus.PROCESSING,
      });

      await expect(
        completeReview(original.id, {
          summary: 'Reuse source summary',
          fixedCode: 'const shared = 1;\nconsole.log(shared);',
          provider: 'mock',
          model: 'mock-v1',
          promptVersion: PROMPT_VERSION,
          findings: [
            {
              category: 'BUG',
              severity: 'LOW',
              title: 'Copied finding title',
              description: 'Copied finding description',
              explanation: 'Copied finding explanation',
              lineStart: 1,
              lineEnd: 1,
              locationUnverified: false,
              recommendation: 'Copied finding recommendation',
              suggestedCode: null,
              guidelineRefs: ['bug-missing-await: Missing await'],
            },
          ],
        }),
      ).resolves.toBe(true);

      const reused = await createReview(
        { id: user.id, role: 'DEVELOPER' },
        {
          inputType: InputType.PASTE,
          programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
          sourceCode,
        },
      );

      // The new review is immediately completed and marked as reused.
      expect(reused.status).toBe(ReviewStatus.COMPLETED);
      expect(reused.reused).toBe(true);
      expect(reused.summary).toBe('Reuse source summary');

      const [storedReused, findings, history] = await Promise.all([
        prisma.review.findUniqueOrThrow({ where: { id: reused.id } }),
        prisma.finding.findMany({ where: { reviewId: reused.id } }),
        prisma.reviewStatusHistory.findMany({ where: { reviewId: reused.id } }),
      ]);

      expect(storedReused.provider).toBe('mock');
      expect(storedReused.model).toBe('mock-v1');
      expect(storedReused.fixedCode).toBe('const shared = 1;\nconsole.log(shared);');
      expect(findings).toHaveLength(1);
      expect(findings[0].title).toBe('Copied finding title');
      expect(findings[0].guidelineRefs).toEqual(['bug-missing-await: Missing await']);
      expect(history).toHaveLength(1);
      expect(history[0].previousStatus).toBeNull();
      expect(history[0].newStatus).toBe(ReviewStatus.COMPLETED);
      expect(history[0].reason).toBe('Reused earlier result');

      // A different user submitting identical code must never reuse the result.
      const otherUser = await createUser();
      try {
        const foreign = await createReview(
          { id: otherUser.id, role: 'DEVELOPER' },
          {
            inputType: InputType.PASTE,
            programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
            sourceCode,
          },
        );

        expect(foreign.id).not.toBe(reused.id);
        expect(foreign.status).toBe(ReviewStatus.PENDING);
        expect(foreign.reused).toBe(false);
      } finally {
        await prisma.user.delete({ where: { id: otherUser.id } });
      }

      // The real AI completion recorded usage; the cached completion did not.
      const [originalUsage, providerActivities] = await Promise.all([
        prisma.usageRecord.findFirst({
          where: { userId: user.id, reviewCount: { gte: 1 } },
        }),
        prisma.providerActivity.findMany({ where: { reviewId: original.id } }),
      ]);
      expect(originalUsage?.reviewCount).toBe(1);
      expect(providerActivities).toHaveLength(1);
      expect(providerActivities[0].provider).toBe('mock');
      expect(await prisma.providerActivity.count({ where: { reviewId: reused.id } })).toBe(0);
    } finally {
      await prisma.user.delete({ where: { id: user.id } });
    }
  });
});

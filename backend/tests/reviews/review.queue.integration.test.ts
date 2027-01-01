/**
 * Real integration test for the async AI review-processing workflow.
 *
 * Uses:
 *  - Real PostgreSQL (test database)
 *  - Real Redis / BullMQ (isolated queue name)
 *  - Real worker processor (processReviewJob)
 *  - Mock AI provider (AI_PROVIDER=mock in .env.test)
 *
 * Does NOT mock: BullMQ, Redis, PostgreSQL, Prisma, or lifecycle transitions.
 */
import { randomUUID } from 'node:crypto';
import { Redis } from 'ioredis';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../src/generated/prisma/client.js';
import {
  InputType,
  ProgrammingLanguage,
  ReviewStatus,
  UserRole,
  UserStatus,
} from '../../src/generated/prisma/enums.js';
import { createReviewRecord } from '../../src/modules/reviews/review.repository.js';
import { createReviewWorker } from '../../src/modules/reviews/review.worker.js';
import { createReviewQueue } from '../../src/modules/reviews/review.queue.js';

// ---------------------------------------------------------------------------
// Safety guard — refuse to run against the development database.
// ---------------------------------------------------------------------------
const DB_URL = process.env.DATABASE_URL ?? '';
if (!DB_URL.includes('test')) {
  throw new Error(
    `[Safety Guard] DATABASE_URL does not identify a test database. ` +
      `Refusing to run integration tests against: "${DB_URL.replace(/:[^:@]+@/, ':***@')}"`,
  );
}

// ---------------------------------------------------------------------------
// Isolated infrastructure — dedicated Prisma client + Redis connection +
// BullMQ queue/worker on a unique queue name so this test never interferes
// with the production queue or other test files.
// ---------------------------------------------------------------------------
const TEST_QUEUE_NAME = `review-processing-integration-test-${randomUUID()}`;

const testRedis = new Redis({
  host: process.env.REDIS_HOST ?? '127.0.0.1',
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: null,
});

const testPrisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: DB_URL }),
});

const testQueue = createReviewQueue(TEST_QUEUE_NAME, testRedis);
const testWorker = createReviewWorker(TEST_QUEUE_NAME, testRedis);

// ---------------------------------------------------------------------------
// Test-data tracking for cleanup.
// ---------------------------------------------------------------------------
let createdUserId: string | null = null;

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
beforeAll(async () => {
  await testPrisma.$connect();
  // Wait for the worker to be ready before enqueuing jobs.
  await testWorker.waitUntilReady();
});

afterAll(async () => {
  // 1. Stop accepting new jobs and drain in-flight work.
  await testWorker.close();

  // 2. Remove the isolated queue and all its Redis keys.
  await testQueue.obliterate({ force: true });
  await testQueue.close();

  // 3. Remove only the records created by this test (cascade deletes review rows).
  if (createdUserId) {
    await testPrisma.user.deleteMany({ where: { id: createdUserId } });
  }

  // 4. Disconnect the test-specific clients.
  await testPrisma.$disconnect();
  await testRedis.quit();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Poll PostgreSQL until the review reaches the expected status or timeout. */
async function waitForReviewStatus(
  reviewId: string,
  expectedStatus: ReviewStatus,
  timeoutMs = 15_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const row = await testPrisma.review.findUnique({
      where: { id: reviewId },
      select: { status: true },
    });

    if (row?.status === expectedStatus) return;

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const row = await testPrisma.review.findUnique({
    where: { id: reviewId },
    select: { status: true },
  });

  throw new Error(
    `Timed out waiting for review ${reviewId} to reach ${expectedStatus}. ` +
      `Current status: ${row?.status ?? 'not found'}`,
  );
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('review queue integration — full async workflow', () => {
  it('processes a real BullMQ job end-to-end and persists AI results in PostgreSQL', async () => {
    // ------------------------------------------------------------------
    // 1. Create a real test user with all required Prisma fields.
    // ------------------------------------------------------------------
    const user = await testPrisma.user.create({
      data: {
        name: 'Queue Integration Test User',
        email: `queue-integration-${randomUUID()}@example.test`,
        passwordHash: 'test-only-not-a-real-password-hash',
        role: UserRole.DEVELOPER,
        status: UserStatus.ACTIVE,
      },
    });
    createdUserId = user.id;

    // ------------------------------------------------------------------
    // 2. Create a review with PENDING status via the repository.
    // ------------------------------------------------------------------
    const sourceCode = 'const answer = 42; // integration test';
    const review = await createReviewRecord({
      userId: user.id,
      inputType: InputType.PASTE,
      programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
      sourceCode,
      contentHash: randomUUID(), // unique per test run
      lineCount: 1,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    expect(review.status).toBe(ReviewStatus.PENDING);

    // ------------------------------------------------------------------
    // 3. Enqueue a real BullMQ job on the isolated test queue.
    // ------------------------------------------------------------------
    await testQueue.add(
      'process-review',
      { reviewId: review.id },
      {
        jobId: review.id,
        removeOnComplete: true,
        removeOnFail: false, // keep on fail so we can inspect if needed
        attempts: 1,
      },
    );

    // ------------------------------------------------------------------
    // 4–7. Poll until the worker claims the review, runs the Mock AI
    //       provider, and persists the result.
    // ------------------------------------------------------------------
    await waitForReviewStatus(review.id, ReviewStatus.COMPLETED);

    // ------------------------------------------------------------------
    // 8. Verify the review is COMPLETED with AI metadata.
    // ------------------------------------------------------------------
    const completedReview = await testPrisma.review.findUniqueOrThrow({
      where: { id: review.id },
    });

    expect(completedReview.status).toBe(ReviewStatus.COMPLETED);
    expect(completedReview.summary).toBeTruthy();
    expect(completedReview.provider).toBe('mock');
    expect(completedReview.model).toBe('mock-v1');
    expect(completedReview.promptVersion).toBe('code-review-v3-explanation-level');
    expect(completedReview.startedAt).not.toBeNull();
    expect(completedReview.finishedAt).not.toBeNull();
    expect(completedReview.attemptCount).toBe(1);

    // ------------------------------------------------------------------
    // 9. Verify findings are persisted in PostgreSQL.
    // ------------------------------------------------------------------
    const findings = await testPrisma.finding.findMany({
      where: { reviewId: review.id },
    });

    // The Mock adapter always returns exactly one finding.
    expect(findings).toHaveLength(1);
    expect(findings[0].category).toBe('CODE_QUALITY');
    expect(findings[0].severity).toBe('INFO');
    expect(findings[0].title).toBe('Mock finding');

    // ------------------------------------------------------------------
    // 10. Verify ReviewStatusHistory: PENDING → PROCESSING → COMPLETED.
    // ------------------------------------------------------------------
    const history = await testPrisma.reviewStatusHistory.findMany({
      where: { reviewId: review.id },
      orderBy: { createdAt: 'asc' },
      select: { previousStatus: true, newStatus: true, reason: true },
    });

    expect(history).toEqual([
      { previousStatus: null, newStatus: ReviewStatus.PENDING, reason: 'Review submitted' },
      { previousStatus: ReviewStatus.PENDING, newStatus: ReviewStatus.PROCESSING, reason: null },
      {
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.COMPLETED,
        reason: 'AI review completed',
      },
    ]);
  });
});

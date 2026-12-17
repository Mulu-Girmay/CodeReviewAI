import { FailureReason, InputType, ReviewStatus } from '../../generated/prisma/enums.js';
import { prisma } from '../../infrastructure/database/db.js';
import type { ReviewListQuery, ReviewSubmissionInput } from './review.validation.js';
import type { ReviewFindingInput } from '../../ai/interfaces/ai.types.js';
const TIMEOUT_RETRY_REASON = 'TIMEOUT_RETRY';
const WORKER_RETRY_REASON = 'WORKER_RETRY';
const EXPLICIT_RETRY_REASON = 'EXPLICIT_RETRY';

export type CreateReviewRecordInput = ReviewSubmissionInput & {
  userId: string;
  contentHash: string;
  lineCount: number;
  expiresAt: Date;
};

export type ReviewLifecycleState = {
  status: ReviewStatus;
  attemptCount: number;
};

type TransitionReviewRecordInputBase = {
  reviewId: string;
  userId?: string;
  expectedStatus: ReviewStatus;
  expectedAttemptCount: number;
  transitionedAt: Date;
};
export const findReviewSource = async (reviewId: string) => {
  return prisma.reviewSource.findUnique({
    where: { reviewId },
    select: {
      reviewId: true,
      sourceCode: true,
      review: {
        select: {
          programmingLanguage: true,
        },
      },
    },
  });
};

export type TransitionReviewRecordInput = TransitionReviewRecordInputBase &
  (
    | {
        newStatus: typeof ReviewStatus.COMPLETED;
        summary: string;
      }
    | {
        newStatus: typeof ReviewStatus.FAILED;
        failureReason: FailureReason;
        failureMessage?: string;
      }
    | {
        newStatus: Exclude<
          ReviewStatus,
          typeof ReviewStatus.COMPLETED | typeof ReviewStatus.FAILED
        >;
        isWorkerRetry?: boolean;
        failureReason?: never;
        failureMessage?: never;
        summary?: never;
      }
  );

export type TransitionReviewRecordResult = 'updated' | 'stale' | 'timeout-retry-used';

export const createReviewRecord = async (input: CreateReviewRecordInput) => {
  return prisma.$transaction(async (tx) => {
    const review = await tx.review.create({
      data: {
        userId: input.userId,
        inputType: input.inputType,
        fileName: input.inputType === InputType.FILE_UPLOAD ? input.fileName : null,
        programmingLanguage: input.programmingLanguage,
        status: ReviewStatus.PENDING,
        contentHash: input.contentHash,
        lineCount: input.lineCount,
        expiresAt: input.expiresAt,
      },
    });

    await tx.reviewSource.create({
      data: {
        reviewId: review.id,
        sourceCode: input.sourceCode,
      },
    });

    await tx.reviewStatusHistory.create({
      data: {
        reviewId: review.id,
        previousStatus: null,
        newStatus: ReviewStatus.PENDING,
        reason: 'Review submitted',
      },
    });

    return review;
  });
};

export const findReviewLifecycleState = async (reviewId: string) => {
  return prisma.review.findUnique({
    where: { id: reviewId },
    select: {
      status: true,
      attemptCount: true,
    },
  });
};

export const findReviewLifecycleStateForUser = async (reviewId: string, userId: string) => {
  return prisma.review.findFirst({
    where: {
      id: reviewId,
      userId,
    },
    select: {
      status: true,
      attemptCount: true,
    },
  });
};

export const transitionReviewRecord = async (
  input: TransitionReviewRecordInput,
): Promise<TransitionReviewRecordResult> => {
  return prisma.$transaction(async (tx) => {
    const isWorkerRetry =
      input.expectedStatus === ReviewStatus.PROCESSING &&
      input.newStatus === ReviewStatus.PENDING &&
      Boolean(input.isWorkerRetry);

    const isTimeoutRetry =
      input.expectedStatus === ReviewStatus.PROCESSING &&
      input.newStatus === ReviewStatus.PENDING &&
      !isWorkerRetry;

    if (isTimeoutRetry) {
      const previousTimeoutRetry = await tx.reviewStatusHistory.findFirst({
        where: {
          reviewId: input.reviewId,
          previousStatus: ReviewStatus.PROCESSING,
          newStatus: ReviewStatus.PENDING,
          reason: TIMEOUT_RETRY_REASON,
        },
        select: { id: true },
      });

      if (previousTimeoutRetry) {
        return 'timeout-retry-used';
      }
    }

    const isTerminal =
      input.newStatus === ReviewStatus.COMPLETED ||
      input.newStatus === ReviewStatus.FAILED ||
      input.newStatus === ReviewStatus.CANCELLED;
    const isProcessing = input.newStatus === ReviewStatus.PROCESSING;
    const updateResult = await tx.review.updateMany({
      where: {
        id: input.reviewId,
        ...(input.userId !== undefined && { userId: input.userId }),
        status: input.expectedStatus,
        attemptCount: input.expectedAttemptCount,
      },
      data: {
        status: input.newStatus,
        finishedAt: isTerminal ? input.transitionedAt : null,
        failureReason:
          input.newStatus === ReviewStatus.FAILED ? (input.failureReason ?? null) : null,
        failureMessage:
          input.newStatus === ReviewStatus.FAILED ? (input.failureMessage ?? null) : null,
        ...(input.newStatus === ReviewStatus.PENDING && {
          startedAt: null,
          ...(input.expectedStatus === ReviewStatus.FAILED && {
            summary: null,
            fixedCode: null,
          }),
        }),
        ...(input.newStatus === ReviewStatus.COMPLETED && {
          summary: input.summary,
        }),
        ...(isProcessing && {
          startedAt: input.transitionedAt,
          attemptCount: { increment: 1 },
        }),
      },
    });

    if (updateResult.count !== 1) {
      return 'stale';
    }

    await tx.reviewStatusHistory.create({
      data: {
        reviewId: input.reviewId,
        previousStatus: input.expectedStatus,
        newStatus: input.newStatus,
        reason: isWorkerRetry
          ? WORKER_RETRY_REASON
          : isTimeoutRetry
            ? TIMEOUT_RETRY_REASON
            : input.expectedStatus === ReviewStatus.FAILED &&
                input.newStatus === ReviewStatus.PENDING
              ? EXPLICIT_RETRY_REASON
              : null,
      },
    });

    return 'updated';
  });
};

export const listReviewsForUser = async (userId: string, query: ReviewListQuery) => {
  const where = {
    userId,
    ...(query.status ? { status: query.status } : {}),
  };
  const skip = (query.page - 1) * query.limit;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip,
      take: query.limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        inputType: true,
        fileName: true,
        programmingLanguage: true,
        status: true,
        lineCount: true,
        summary: true,
        startedAt: true,
        finishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.review.count({ where }),
  ]);

  return { reviews, total };
};

export const findReviewForUser = async (reviewId: string, userId: string) => {
  return prisma.review.findFirst({
    where: {
      id: reviewId,
      userId,
    },
    select: {
      id: true,
      inputType: true,
      fileName: true,
      programmingLanguage: true,
      status: true,
      lineCount: true,
      attemptCount: true,
      summary: true,
      fixedCode: true,
      provider: true,
      model: true,
      failureReason: true,
      failureMessage: true,
      startedAt: true,
      finishedAt: true,
      expiresAt: true,
      createdAt: true,
      updatedAt: true,
      source: {
        select: {
          sourceCode: true,
        },
      },
      findings: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          category: true,
          severity: true,
          title: true,
          description: true,
          explanation: true,
          lineStart: true,
          lineEnd: true,
          locationUnverified: true,
          recommendation: true,
          suggestedCode: true,
          guidelineRefs: true,
          createdAt: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          previousStatus: true,
          newStatus: true,
          reason: true,
          createdAt: true,
        },
      },
    },
  });
};

export const deleteReviewForUser = async (reviewId: string, userId: string) => {
  return prisma.review.deleteMany({
    where: {
      id: reviewId,
      userId,
    },
  });
};

/**
 * Returns IDs of reviews that have been PENDING for longer than `olderThanMs`.
 * A short minimum age prevents racing with brand-new submissions.
 */
export const findStuckPendingReviews = async (olderThanMs: number): Promise<string[]> => {
  const cutoff = new Date(Date.now() - olderThanMs);

  const rows = await prisma.review.findMany({
    where: {
      status: ReviewStatus.PENDING,
      createdAt: { lt: cutoff },
    },
    select: { id: true },
    orderBy: { createdAt: 'asc' },
  });

  return rows.map((r) => r.id);
};

export const findStuckProcessingReviews = async (olderThanMs: number): Promise<string[]> => {
  const cutoff = new Date(Date.now() - olderThanMs);

  const rows = await prisma.review.findMany({
    where: {
      status: ReviewStatus.PROCESSING,
      startedAt: { lt: cutoff },
    },
    select: { id: true },
    orderBy: { startedAt: 'asc' },
  });

  return rows.map((r) => r.id);
};

export type CompleteReviewRecordInput = {
  reviewId: string;
  expectedAttemptCount: number;
  summary: string;
  fixedCode: string | null;
  provider: string;
  model: string;
  promptVersion: string;
  findings: ReviewFindingInput[];
  transitionedAt: Date;
};

export type CompleteReviewRecordResult = 'updated' | 'stale';

export const completeReviewRecord = async (
  input: CompleteReviewRecordInput,
): Promise<CompleteReviewRecordResult> => {
  return prisma.$transaction(async (tx) => {
    // 1. Complete only if the review is still PROCESSING
    // and belongs to the expected processing attempt.
    const updateResult = await tx.review.updateMany({
      where: {
        id: input.reviewId,
        status: ReviewStatus.PROCESSING,
        attemptCount: input.expectedAttemptCount,
      },
      data: {
        status: ReviewStatus.COMPLETED,
        summary: input.summary,
        fixedCode: input.fixedCode,
        provider: input.provider,
        model: input.model,
        promptVersion: input.promptVersion,
        finishedAt: input.transitionedAt,
        failureReason: null,
        failureMessage: null,
      },
    });

    // Another operation may have cancelled or changed the review.
    if (updateResult.count !== 1) {
      return 'stale';
    }

    // 2. Save all findings in the same transaction.
    if (input.findings.length > 0) {
      await tx.finding.createMany({
        data: input.findings.map((finding) => ({
          reviewId: input.reviewId,
          category: finding.category,
          severity: finding.severity,
          title: finding.title,
          description: finding.description,
          explanation: finding.explanation,
          lineStart: finding.lineStart,
          lineEnd: finding.lineEnd,
          locationUnverified: finding.locationUnverified,
          recommendation: finding.recommendation,
          suggestedCode: finding.suggestedCode,
          guidelineRefs: finding.guidelineRefs ?? [],
        })),
      });
    }

    // 3. Record the status transition.
    await tx.reviewStatusHistory.create({
      data: {
        reviewId: input.reviewId,
        previousStatus: ReviewStatus.PROCESSING,
        newStatus: ReviewStatus.COMPLETED,
        reason: 'AI review completed',
      },
    });

    return 'updated';
  });
};

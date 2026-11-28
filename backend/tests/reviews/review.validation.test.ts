import { describe, expect, it } from 'vitest';
import { InputType, ProgrammingLanguage, ReviewStatus } from '../../src/generated/prisma/enums.js';
import {
  reviewIdParamsSchema,
  reviewListQuerySchema,
  reviewSubmissionSchema,
} from '../../src/modules/reviews/review.validation.js';

describe('reviewSubmissionSchema', () => {
  const pasteRequest = {
    inputType: InputType.PASTE,
    programmingLanguage: ProgrammingLanguage.TYPESCRIPT,
    sourceCode: 'const answer: number = 42;',
  };

  it('accepts a valid PASTE request without a fileName', () => {
    expect(reviewSubmissionSchema.safeParse(pasteRequest).success).toBe(true);
  });

  it('accepts a valid FILE_UPLOAD request with a safe fileName', () => {
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        inputType: InputType.FILE_UPLOAD,
        fileName: 'main.ts',
      }).success,
    ).toBe(true);
  });

  it('rejects unsupported enum values and whitespace-only source code', () => {
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        inputType: 'URL',
      }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        programmingLanguage: 'RUST',
      }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        sourceCode: ' \n\t ',
      }).success,
    ).toBe(false);
  });

  it('rejects null bytes that PostgreSQL text fields cannot store', () => {
    const sourceCode = `const value = ${String.fromCharCode(0)};`;

    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        sourceCode,
      }).success,
    ).toBe(false);
  });

  it('measures the source-code limit in UTF-8 bytes', () => {
    const exactlyOneMiB = 'é'.repeat((1024 * 1024) / 2);
    const overOneMiB = `${exactlyOneMiB}é`;

    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        sourceCode: exactlyOneMiB,
      }).success,
    ).toBe(true);
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        sourceCode: overOneMiB,
      }).success,
    ).toBe(false);
  });

  it('rejects fileName on PASTE and requires it for FILE_UPLOAD', () => {
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        fileName: 'main.ts',
      }).success,
    ).toBe(false);
    expect(
      reviewSubmissionSchema.safeParse({
        ...pasteRequest,
        inputType: InputType.FILE_UPLOAD,
      }).success,
    ).toBe(false);
  });

  it('rejects path traversal and invalid file names', () => {
    for (const fileName of [
      '../main.ts',
      '..\\main.ts',
      '.',
      '..',
      'name?.ts',
      'main.ts\n',
      '   ',
    ]) {
      expect(
        reviewSubmissionSchema.safeParse({
          ...pasteRequest,
          inputType: InputType.FILE_UPLOAD,
          fileName,
        }).success,
      ).toBe(false);
    }
  });
});

describe('reviewListQuerySchema', () => {
  it('coerces query numbers and supplies default pagination', () => {
    expect(reviewListQuerySchema.parse({})).toEqual({
      page: 1,
      limit: 10,
    });
    expect(
      reviewListQuerySchema.parse({
        page: '3',
        limit: '20',
        status: ReviewStatus.PROCESSING,
      }),
    ).toEqual({
      page: 3,
      limit: 20,
      status: ReviewStatus.PROCESSING,
    });
  });

  it('rejects invalid pagination, oversized pages, invalid statuses, and userId', () => {
    for (const query of [
      { page: '0' },
      { page: '-1' },
      { page: '1.5' },
      { page: 'not-a-number' },
      { limit: '0' },
      { limit: '21' },
      { limit: '2.5' },
      { limit: 'invalid' },
      { status: 'UNKNOWN' },
      { userId: 'another-user' },
    ]) {
      expect(reviewListQuerySchema.safeParse(query).success).toBe(false);
    }
  });
});

describe('reviewIdParamsSchema', () => {
  it('accepts a UUID and rejects malformed IDs or extra parameters', () => {
    expect(
      reviewIdParamsSchema.safeParse({
        reviewId: '2f5c27cf-9502-4c33-9ef8-fd5e66eb7b83',
      }).success,
    ).toBe(true);
    expect(reviewIdParamsSchema.safeParse({ reviewId: 'not-a-uuid' }).success).toBe(false);
    expect(
      reviewIdParamsSchema.safeParse({
        reviewId: '2f5c27cf-9502-4c33-9ef8-fd5e66eb7b83',
        userId: 'another-user',
      }).success,
    ).toBe(false);
  });
});

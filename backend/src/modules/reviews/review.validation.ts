import { z } from 'zod';
import { InputType, ProgrammingLanguage, ReviewStatus } from '../../generated/prisma/enums.js';

const MAX_SOURCE_CODE_BYTES = 1024 * 1024;
const MAX_FILE_NAME_LENGTH = 255;
const DEFAULT_REVIEW_PAGE = 1;
const DEFAULT_REVIEW_PAGE_SIZE = 10;
const MAX_REVIEW_PAGE_SIZE = 20;
const MAX_REVIEW_PAGE = Math.floor(Number.MAX_SAFE_INTEGER / MAX_REVIEW_PAGE_SIZE);

const sourceCodeSchema = z.string().superRefine((sourceCode, context) => {
  if (sourceCode.trim().length === 0) {
    context.addIssue({
      code: 'custom',
      message: 'Source code cannot be empty',
    });
  }

  if (sourceCode.includes('\u0000')) {
    context.addIssue({
      code: 'custom',
      message: 'Source code cannot contain null bytes',
    });
  }

  if (Buffer.byteLength(sourceCode, 'utf8') > MAX_SOURCE_CODE_BYTES) {
    context.addIssue({
      code: 'custom',
      message: 'Source code cannot exceed 1 MiB',
    });
  }
});

const fileNameSchema = z
  .string()
  .min(1, 'File name is required')
  .max(MAX_FILE_NAME_LENGTH, 'File name cannot exceed 255 characters')
  .refine(
    (fileName) => fileName === fileName.trim(),
    'File name cannot start or end with whitespace',
  )
  .refine((fileName) => fileName !== '.' && fileName !== '..', 'Invalid file name')
  .refine((fileName) => !/[\\/]/u.test(fileName), 'File name cannot contain path separators')
  .refine(
    (fileName) =>
      !Array.from(fileName).some((character) => {
        const code = character.charCodeAt(0);
        return code <= 0x1f || code === 0x7f;
      }),
    'File name cannot contain control characters',
  )
  .refine((fileName) => !/[<>:"|?*]/u.test(fileName), 'File name contains invalid characters')
  .refine((fileName) => !/[. ]$/u.test(fileName), 'File name cannot end with a dot or space');

const commonReviewFields = {
  programmingLanguage: z.enum(ProgrammingLanguage),
  sourceCode: sourceCodeSchema,
  // Optional learning mode: beginner asks the model for plain-language explanations.
  explanationLevel: z.enum(['standard', 'beginner']).default('standard'),
};

const pasteReviewSchema = z.strictObject({
  ...commonReviewFields,
  inputType: z.literal(InputType.PASTE),
});

const fileUploadReviewSchema = z.strictObject({
  ...commonReviewFields,
  inputType: z.literal(InputType.FILE_UPLOAD),
  fileName: fileNameSchema,
});

export const reviewSubmissionSchema = z.discriminatedUnion('inputType', [
  pasteReviewSchema,
  fileUploadReviewSchema,
]);

export type ReviewSubmissionInput = z.infer<typeof reviewSubmissionSchema>;

export const reviewListQuerySchema = z.strictObject({
  page: z.coerce
    .number()
    .int()
    .min(1, 'Page must be a positive integer')
    .max(MAX_REVIEW_PAGE, 'Page is too large')
    .default(DEFAULT_REVIEW_PAGE),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be a positive integer')
    .max(MAX_REVIEW_PAGE_SIZE, `Limit cannot exceed ${MAX_REVIEW_PAGE_SIZE}`)
    .default(DEFAULT_REVIEW_PAGE_SIZE),
  status: z.enum(ReviewStatus).optional(),
});

export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>;

export const reviewIdParamsSchema = z.strictObject({
  reviewId: z.string().uuid('Review ID must be a valid UUID'),
});

export type ReviewIdParams = z.infer<typeof reviewIdParamsSchema>;

export const reviewActionQuerySchema = z.strictObject({});
export const reviewActionBodySchema = z.strictObject({}).optional();

import { z } from 'zod'
import { reviewLanguageValues } from '../../../shared/settings/reviewPreferences'

export const MAX_SOURCE_CODE_BYTES = 1024 * 1024
const MAX_FILE_NAME_LENGTH = 255

const sourceCodeSchema = z.string().superRefine((sourceCode, context) => {
  if (sourceCode.trim().length === 0) {
    context.addIssue({ code: 'custom', message: 'Source code cannot be empty' })
  }

  if (sourceCode.includes('\u0000')) {
    context.addIssue({ code: 'custom', message: 'Source code cannot contain null bytes' })
  }

  if (new TextEncoder().encode(sourceCode).length > MAX_SOURCE_CODE_BYTES) {
    context.addIssue({ code: 'custom', message: 'Source code cannot exceed 1 MiB' })
  }
})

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
        const code = character.charCodeAt(0)
        return code <= 0x1f || code === 0x7f
      }),
    'File name cannot contain control characters',
  )
  .refine((fileName) => !/[<>:"|?*]/u.test(fileName), 'File name contains invalid characters')
  .refine((fileName) => !/[. ]$/u.test(fileName), 'File name cannot end with a dot or space')

const commonReviewFields = {
  programmingLanguage: z.enum(reviewLanguageValues),
  sourceCode: sourceCodeSchema,
  explanationLevel: z.enum(['standard', 'beginner'] as const),
}

export const reviewSubmissionSchema = z.discriminatedUnion('inputType', [
  z.strictObject({
    ...commonReviewFields,
    inputType: z.literal('PASTE'),
  }),
  z.strictObject({
    ...commonReviewFields,
    inputType: z.literal('FILE_UPLOAD'),
    fileName: fileNameSchema,
  }),
])

export type ReviewSubmission = z.infer<typeof reviewSubmissionSchema>

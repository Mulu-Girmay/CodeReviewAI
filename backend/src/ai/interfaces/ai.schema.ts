import { z } from 'zod';

export const AIFindingSchema = z
  .object({
    category: z.enum(['BUG', 'SECURITY', 'PERFORMANCE', 'CODE_QUALITY']),

    severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO']),

    title: z.string().trim().min(1).max(255),
    description: z.string().trim().min(1),
    explanation: z.string().trim().min(1),

    lineStart: z.number().int().positive().nullable(),
    lineEnd: z.number().int().positive().nullable(),

    locationUnverified: z.boolean(),

    recommendation: z.string().trim().min(1),
    suggestedCode: z.string().nullable(),

    guidelineIds: z
      .array(z.string().trim().min(1))
      .optional()
      .transform((ids) => ids ?? []),
  })
  .strict()
  .superRefine((finding, ctx) => {
    if ((finding.lineStart === null) !== (finding.lineEnd === null)) {
      ctx.addIssue({
        code: 'custom',
        message: 'lineStart and lineEnd must both be null or both have values',
        path: ['lineEnd'],
      });
    }

    if (
      finding.lineStart !== null &&
      finding.lineEnd !== null &&
      finding.lineEnd < finding.lineStart
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'lineEnd must be greater than or equal to lineStart',
        path: ['lineEnd'],
      });
    }
  });

export const AIReviewResponseSchema = z
  .object({
    summary: z.string().trim().min(1),
    fixedCode: z
      .string()
      .nullable()
      .optional()
      .transform((value) => {
        if (typeof value !== 'string') return null;
        return value.trim().length === 0 ? null : value;
      }),
    findings: z.array(AIFindingSchema),
    // Filled in by the adapter from provider usage metadata, never by the model itself.
    usage: z
      .object({
        inputTokens: z.number().int().nonnegative(),
        outputTokens: z.number().int().nonnegative(),
      })
      .optional(),
  })
  .strict(); //rejects unexpected properties instead of silently accepting them.

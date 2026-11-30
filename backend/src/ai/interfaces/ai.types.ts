import type { z } from 'zod';

import type { AIFindingSchema, AIReviewResponseSchema } from './ai.schema.js';

export type AIFinding = z.infer<typeof AIFindingSchema>;

export type AIReviewResponse = z.infer<typeof AIReviewResponseSchema>;

export type AIReviewRequest = {
  sourceCode: string;
  programmingLanguage: string;
};

import type { z } from 'zod';

import type { RetrievedGuideline } from '../rag/rag.types.js';
import type { AIFindingSchema, AIReviewResponseSchema } from './ai.schema.js';

export type AIFinding = z.infer<typeof AIFindingSchema>;

export type AIReviewResponse = z.infer<typeof AIReviewResponseSchema>;

export type AIReviewRequest = {
  sourceCode: string;
  programmingLanguage: string;
  /** Guidelines retrieved by RAG. Absent or empty when RAG is off. */
  guidelines?: RetrievedGuideline[];
};

/** A finding as stored: the model's guideline ids are replaced by verified labels. */
export type ReviewFindingInput = Omit<AIFinding, 'guidelineIds'> & {
  guidelineRefs?: string[];
};

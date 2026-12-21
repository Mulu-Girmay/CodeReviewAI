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
  /**
   * Explanation level for learning mode. "beginner" asks providers for plain-language
   * explanations with a small analogy; the JSON response schema stays identical.
   */
  explanationLevel?: 'standard' | 'beginner';
};

/** Token usage reported by the provider for one review call. */
export type AITokenUsage = {
  inputTokens: number;
  outputTokens: number;
};

/** A finding as stored: the model's guideline ids are replaced by verified labels. */
export type ReviewFindingInput = Omit<AIFinding, 'guidelineIds'> & {
  guidelineRefs?: string[];
};

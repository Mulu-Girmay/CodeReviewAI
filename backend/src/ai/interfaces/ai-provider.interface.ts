import type { AIReviewRequest, AIReviewResponse } from './ai.types.js';

export interface AIProvider {
  readonly providerName: string;
  readonly modelName: string;

  reviewCode(request: AIReviewRequest): Promise<AIReviewResponse>;
}

import { createAIGateway } from '../../ai/gateway/ai-provider.factory.js';
import { AIReviewResponseSchema } from '../../ai/interfaces/ai.schema.js';
import type { AIReviewRequest } from '../../ai/interfaces/ai.types.js';
import type { AIGateway } from '../../ai/gateway/ai.gateway.js';
import { validateFindingLocations } from './review-location.validator.js';

const PROMPT_VERSION = 'code-review-v1';

export function createReviewAIService(gateway: AIGateway = createAIGateway()) {
  async function analyzeReview(request: AIReviewRequest) {
    // 1. Send the source code to the first available provider.
    const result = await gateway.reviewCodeWithProvider(request);

    // 2. Validate the response again before using it.
    const validatedResponse = AIReviewResponseSchema.parse(result.response);

    // 3. Verify that reported line numbers exist in the source.
    const findings = validateFindingLocations(validatedResponse.findings, request.sourceCode);

    // 4. Return everything needed to complete the review.
    return {
      summary: validatedResponse.summary,
      fixedCode: validatedResponse.fixedCode,
      findings,
      provider: result.provider,
      model: result.model,
      promptVersion: PROMPT_VERSION,
    };
  }

  return { analyzeReview };
}

export const reviewAIService = createReviewAIService();

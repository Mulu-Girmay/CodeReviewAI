import { createAIGateway } from '../../ai/gateway/ai-provider.factory.js';
import { AIReviewResponseSchema } from '../../ai/interfaces/ai.schema.js';
import type { AIReviewRequest } from '../../ai/interfaces/ai.types.js';
import type { AIGateway } from '../../ai/gateway/ai.gateway.js';
import { validateFindingLocations } from './review-location.validator.js';

const PROMPT_VERSION = 'code-review-v1';

export function createReviewAIService(gateway: AIGateway = createAIGateway()) {
  async function analyzeReview(request: AIReviewRequest) {
    // 1. Send the source code to the configured AI provider.
    const response = await gateway.reviewCode(request);

    // 2. Validate the response again before using it.
    const validatedResponse = AIReviewResponseSchema.parse(response);

    // 3. Verify that reported line numbers exist in the source.
    const findings = validateFindingLocations(validatedResponse.findings, request.sourceCode);

    // 4. Retrieve provider and model information.
    const providerInfo = gateway.getProviderInfo();

    // 5. Return everything needed to complete the review.
    return {
      summary: validatedResponse.summary,
      findings,
      provider: providerInfo.provider,
      model: providerInfo.model,
      promptVersion: PROMPT_VERSION,
    };
  }

  return { analyzeReview };
}

export const reviewAIService = createReviewAIService();

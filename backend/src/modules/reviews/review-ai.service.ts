import { createAIGateway } from '../../ai/gateway/ai-provider.factory.js';
import { AIReviewResponseSchema } from '../../ai/interfaces/ai.schema.js';
import type { AIReviewRequest, ReviewFindingInput } from '../../ai/interfaces/ai.types.js';
import type { AIGateway } from '../../ai/gateway/ai.gateway.js';
import { resolveGuidelineRefs } from '../../ai/rag/guidelines.js';
import { retrieveGuidelines } from '../../ai/rag/retriever.js';
import { validateFindingLocations } from './review-location.validator.js';

const PROMPT_VERSION = 'code-review-v3-explanation-level';

export { PROMPT_VERSION };

export function createReviewAIService(
  gateway: AIGateway = createAIGateway(),
  retrieve: typeof retrieveGuidelines = retrieveGuidelines,
) {
  async function analyzeReview(request: AIReviewRequest) {
    // 1. RAG: find the guidelines most relevant to this code (empty if RAG is off).
    const guidelines = await retrieve({
      sourceCode: request.sourceCode,
      programmingLanguage: request.programmingLanguage,
    });

    // 2. Send the code plus the guidelines to the AI provider.
    const result = await gateway.reviewCodeWithProvider({ ...request, guidelines });

    // 3. Validate the response and verify the reported line numbers.
    const validatedResponse = AIReviewResponseSchema.parse(result.response);
    const locatedFindings = validateFindingLocations(
      validatedResponse.findings,
      request.sourceCode,
    );

    // 4. Grounding check: keep only citations of guidelines that were really retrieved.
    const findings: ReviewFindingInput[] = locatedFindings.map(({ guidelineIds, ...finding }) => ({
      ...finding,
      guidelineRefs: resolveGuidelineRefs(guidelineIds, guidelines),
    }));

    return {
      summary: validatedResponse.summary,
      fixedCode: validatedResponse.fixedCode,
      findings,
      provider: result.provider,
      model: result.model,
      promptVersion: PROMPT_VERSION,
      usage: result.usage,
    };
  }

  return { analyzeReview };
}

export const reviewAIService = createReviewAIService();

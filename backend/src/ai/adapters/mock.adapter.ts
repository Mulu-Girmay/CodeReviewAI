import type { AIProvider } from '../interfaces/ai-provider.interface.js';
import type { AIReviewRequest, AIReviewResponse } from '../interfaces/ai.types.js';

export class MockAIAdapter implements AIProvider {
  readonly providerName = 'mock';
  readonly modelName = 'mock-v1';

  async reviewCode(request: AIReviewRequest): Promise<AIReviewResponse> {
    return {
      summary: `Mock review completed for ${request.programmingLanguage}. No actual AI analysis was performed.`,
      fixedCode: null,
      usage: { inputTokens: 0, outputTokens: 0 },

      findings: [
        {
          category: 'CODE_QUALITY',
          severity: 'INFO',
          title: 'Mock finding',
          description: 'This is a predefined finding returned by the Mock adapter.',
          explanation:
            'The Mock adapter does not analyze submitted source code. This finding exists only to test the review workflow.',
          lineStart: null,
          lineEnd: null,
          locationUnverified: true,
          recommendation:
            'Replace the Mock adapter with a real AI provider for actual code analysis.',
          suggestedCode: null,
          guidelineIds: [],
        },
      ],
    };
  }
}

import logger from '../../infrastructure/logger/winston.js';
import type { AIProvider } from '../interfaces/ai-provider.interface.js';
import type { AIReviewRequest, AIReviewResponse, AITokenUsage } from '../interfaces/ai.types.js';

const NO_USAGE: AITokenUsage = { inputTokens: 0, outputTokens: 0 };

export class AIGateway {
  private readonly providers: AIProvider[];

  constructor(providers: AIProvider | AIProvider[]) {
    this.providers = Array.isArray(providers) ? providers : [providers];

    if (this.providers.length === 0) {
      throw new Error('At least one AI provider must be configured');
    }
  }

  async reviewCode(request: AIReviewRequest): Promise<AIReviewResponse> {
    const result = await this.reviewCodeWithProvider(request);
    return result.response;
  }

  async reviewCodeWithProvider(request: AIReviewRequest) {
    for (const [index, provider] of this.providers.entries()) {
      try {
        const response = await provider.reviewCode(request);

        return {
          response,
          provider: provider.providerName,
          model: provider.modelName,
          usage: response.usage ?? NO_USAGE,
        };
      } catch (error) {
        logger.warn('AI provider failed', {
          provider: provider.providerName,
          model: provider.modelName,
          fallbackProvider: this.providers[index + 1]?.providerName,
          error: error instanceof Error ? error.message : String(error),
        });

        if (index === this.providers.length - 1) {
          throw error;
        }
      }
    }

    throw new Error('No AI provider completed the review');
  }

  getProviderInfo() {
    return {
      provider: this.providers[0].providerName,
      model: this.providers[0].modelName,
    };
  }
}

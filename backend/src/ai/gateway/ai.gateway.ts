import type { AIProvider } from '../interfaces/ai.provider.interface.js';
import type { AIReviewRequest, AIReviewResponse } from '../interfaces/ai.types.js';

export class AIGateway {
  constructor(private readonly provider: AIProvider) {}

  async reviewCode(request: AIReviewRequest): Promise<AIReviewResponse> {
    return this.provider.reviewCode(request);
  }

  getProviderInfo() {
    return {
      provider: this.provider.providerName,
      model: this.provider.modelName,
    };
  }
}

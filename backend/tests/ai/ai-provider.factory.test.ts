import { describe, expect, it, vi } from 'vitest';

import { createAIGateway } from '../../src/ai/gateway/ai-provider.factory.js';
import { AIReviewResponseSchema } from '../../src/ai/interfaces/ai.schema.js';

describe('AI Provider Factory', () => {
  it('should create a gateway using the configured provider', () => {
    const gateway = createAIGateway();

    expect(gateway.getProviderInfo()).toEqual({
      provider: 'mock',
      model: 'mock-v1',
    });
  });

  it('should successfully review code through the created gateway', async () => {
    const gateway = createAIGateway();

    const response = await gateway.reviewCode({
      sourceCode: 'const total = 100;',
      programmingLanguage: 'TYPESCRIPT',
    });

    expect(AIReviewResponseSchema.safeParse(response).success).toBe(true);
  });
  it('should fall back to mock when the selected provider has no API key', async () => {
    vi.resetModules();

    vi.doMock('../../src/config/environment.js', () => ({
      env: {
        AI_PROVIDER: 'openai',
        OPENAI_API_KEY: '',
        OPENAI_MODEL: 'test-model',
        GEMINI_API_KEY: undefined,
        GEMINI_MODEL: 'test-model',
      },
    }));

    const { createAIGateway } = await import('../../src/ai/gateway/ai-provider.factory.js');

    expect(createAIGateway().getProviderInfo()).toEqual({
      provider: 'mock',
      model: 'mock-v1',
    });

    vi.doUnmock('../../src/config/environment.js');
    vi.resetModules();
  });
});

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
  it('should not fall back to mock when no real provider has an API key', async () => {
    vi.resetModules();

    vi.doMock('../../src/config/environment.js', () => ({
      env: {
        AI_PROVIDER: 'openai',
        OPENAI_API_KEY: '',
        OPENAI_MODEL: 'test-model',
        GEMINI_API_KEY: undefined,
        GEMINI_MODEL: 'test-model',
        AI_TIMEOUT_MS: 60_000,
      },
    }));

    const { createAIGateway } = await import('../../src/ai/gateway/ai-provider.factory.js');

    expect(() => createAIGateway()).toThrow('At least one AI provider must be configured');

    vi.doUnmock('../../src/config/environment.js');
    vi.resetModules();
  });

  it('should fall back to another configured real provider when the primary key is missing', async () => {
    vi.resetModules();

    vi.doMock('../../src/config/environment.js', () => ({
      env: {
        AI_PROVIDER: 'openai',
        OPENAI_API_KEY: '',
        OPENAI_MODEL: 'test-model',
        GEMINI_API_KEY: 'test-gemini-key',
        GEMINI_MODEL: 'gemini-3.8-flash',
        AI_TIMEOUT_MS: 60_000,
      },
    }));

    const { createAIGateway } = await import('../../src/ai/gateway/ai-provider.factory.js');

    expect(createAIGateway().getProviderInfo()).toEqual({
      provider: 'gemini',
      model: 'gemini-3.8-flash',
    });

    vi.doUnmock('../../src/config/environment.js');
    vi.resetModules();
  });
});

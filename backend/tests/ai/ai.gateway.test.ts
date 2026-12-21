import { describe, expect, it, vi } from 'vitest';

import { AIGateway } from '../../src/ai/gateway/ai.gateway.js';
import type { AIProvider } from '../../src/ai/interfaces/ai-provider.interface.js';
import type { AIReviewRequest, AIReviewResponse } from '../../src/ai/interfaces/ai.types.js';

describe('AIGateway', () => {
  const mockResponse: AIReviewResponse = {
    summary: 'Code review completed.',
    findings: [],
  };

  const request: AIReviewRequest = {
    sourceCode: 'const total = 10;',
    programmingLanguage: 'TYPESCRIPT',
  };

  const mockProvider: AIProvider = {
    providerName: 'mock',
    modelName: 'mock-v1',
    reviewCode: vi.fn().mockResolvedValue(mockResponse),
  };

  it('should forward requests to the configured provider', async () => {
    const gateway = new AIGateway(mockProvider);

    const result = await gateway.reviewCode(request);

    expect(mockProvider.reviewCode).toHaveBeenCalledWith(request);
    expect(result).toEqual(mockResponse);
  });

  it('should return provider information', () => {
    const gateway = new AIGateway(mockProvider);

    expect(gateway.getProviderInfo()).toEqual({
      provider: 'mock',
      model: 'mock-v1',
    });
  });

  it('should propagate provider errors', async () => {
    const failingProvider: AIProvider = {
      providerName: 'mock',
      modelName: 'mock-v1',
      reviewCode: vi.fn().mockRejectedValue(new Error('Provider unavailable')),
    };

    const gateway = new AIGateway(failingProvider);

    await expect(gateway.reviewCode(request)).rejects.toThrow('Provider unavailable');
  });

  it('should try the next provider and return the provider that succeeded', async () => {
    const failingProvider: AIProvider = {
      providerName: 'gemini',
      modelName: 'gemini-test',
      reviewCode: vi.fn().mockRejectedValue(new Error('Gemini unavailable')),
    };
    const fallbackProvider: AIProvider = {
      providerName: 'openai',
      modelName: 'openai-test',
      reviewCode: vi.fn().mockResolvedValue(mockResponse),
    };
    const gateway = new AIGateway([failingProvider, fallbackProvider]);

    const result = await gateway.reviewCodeWithProvider(request);

    expect(failingProvider.reviewCode).toHaveBeenCalledWith(request);
    expect(fallbackProvider.reviewCode).toHaveBeenCalledWith(request);
    expect(result).toEqual({
      response: mockResponse,
      provider: 'openai',
      model: 'openai-test',
      usage: { inputTokens: 0, outputTokens: 0 },
    });
  });

  it('should forward provider-reported token usage', async () => {
    const usageProvider: AIProvider = {
      providerName: 'gemini',
      modelName: 'gemini-test',
      reviewCode: vi.fn().mockResolvedValue({
        ...mockResponse,
        usage: { inputTokens: 31, outputTokens: 9 },
      }),
    };

    const gateway = new AIGateway(usageProvider);

    await expect(gateway.reviewCodeWithProvider(request)).resolves.toMatchObject({
      usage: { inputTokens: 31, outputTokens: 9 },
    });
  });
});

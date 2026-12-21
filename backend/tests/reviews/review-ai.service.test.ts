import { describe, expect, it, vi } from 'vitest';
import { AIGateway } from '../../src/ai/gateway/ai.gateway.js';
import type { AIProvider } from '../../src/ai/interfaces/ai-provider.interface.js';
import { createReviewAIService } from '../../src/modules/reviews/review-ai.service.js';

describe('Review AI Service', () => {
  const validResponse = {
    summary: 'The code contains one potential bug.',
    fixedCode: 'if (value != null) {\n  console.log(value);\n}',
    findings: [
      {
        category: 'BUG' as const,
        severity: 'HIGH' as const,
        title: 'Potential null reference',
        description: 'The variable may be null.',
        explanation: 'The code accesses a property without checking the value.',
        lineStart: 2,
        lineEnd: 2,
        locationUnverified: false,
        recommendation: 'Check the value before accessing the property.',
        suggestedCode: null,
      },
    ],
  };

  function createTestService(response = validResponse) {
    const reviewCode = vi.fn().mockResolvedValue(response);

    const provider: AIProvider = {
      providerName: 'mock',
      modelName: 'mock-v1',
      reviewCode,
    };

    const gateway = new AIGateway(provider);

    return {
      service: createReviewAIService(gateway),
      reviewCode,
    };
  }

  it('should analyze source code and return the review result', async () => {
    const { service, reviewCode } = createTestService();

    const result = await service.analyzeReview({
      sourceCode: 'const value = 10;\nconsole.log(value);',
      programmingLanguage: 'JavaScript',
    });

    expect(reviewCode).toHaveBeenCalledOnce();

    expect(result).toMatchObject({
      summary: validResponse.summary,
      fixedCode: validResponse.fixedCode,
      provider: 'mock',
      model: 'mock-v1',
      promptVersion: 'code-review-v3-explanation-level',
    });

    expect(result.findings).toHaveLength(1);
  });

  it('should forward provider token usage alongside the review result', async () => {
    const { service } = createTestService({
      ...validResponse,
      usage: { inputTokens: 25, outputTokens: 6 },
    });

    const result = await service.analyzeReview({
      sourceCode: 'const value = 10;\nconsole.log(value);',
      programmingLanguage: 'JavaScript',
    });

    expect(result.usage).toEqual({ inputTokens: 25, outputTokens: 6 });
  });

  it('should mark findings with out-of-range lines as unverified', async () => {
    const { service } = createTestService();

    const result = await service.analyzeReview({
      sourceCode: 'console.log("Hello");',
      programmingLanguage: 'JavaScript',
    });

    expect(result.findings[0].locationUnverified).toBe(true);
  });

  it('should reject an invalid AI response', async () => {
    const invalidResponse = {
      summary: '',
      findings: [],
    };

    const { service } = createTestService(invalidResponse);

    await expect(
      service.analyzeReview({
        sourceCode: 'console.log("Hello");',
        programmingLanguage: 'JavaScript',
      }),
    ).rejects.toThrow();
  });

  it('should propagate provider errors', async () => {
    const provider: AIProvider = {
      providerName: 'mock',
      modelName: 'mock-v1',
      reviewCode: vi.fn().mockRejectedValue(new Error('Provider unavailable')),
    };

    const service = createReviewAIService(new AIGateway(provider));

    await expect(
      service.analyzeReview({
        sourceCode: 'console.log("Hello");',
        programmingLanguage: 'JavaScript',
      }),
    ).rejects.toThrow('Provider unavailable');
  });
});

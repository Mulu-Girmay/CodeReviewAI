import { describe, expect, it } from 'vitest';

import { MockAIAdapter } from '../../src/ai/adapters/mock.adapter.js';
import { AIReviewResponseSchema } from '../../src/ai/interfaces/ai.schema.js';

describe('MockAIAdapter', () => {
  const adapter = new MockAIAdapter();

  it('should identify itself correctly', () => {
    expect(adapter.providerName).toBe('mock');
    expect(adapter.modelName).toBe('mock-v1');
  });

  it('should return a valid review response', async () => {
    const response = await adapter.reviewCode({
      sourceCode: 'const total = 100;',
      programmingLanguage: 'TYPESCRIPT',
    });

    expect(AIReviewResponseSchema.safeParse(response).success).toBe(true);
  });

  it('should return a summary containing the programming language', async () => {
    const response = await adapter.reviewCode({
      sourceCode: 'print("Hello")',
      programmingLanguage: 'PYTHON',
    });

    expect(response.summary).toContain('PYTHON');
  });

  it('should return predefined findings', async () => {
    const response = await adapter.reviewCode({
      sourceCode: 'const total = 100;',
      programmingLanguage: 'TYPESCRIPT',
    });

    expect(response.findings).toHaveLength(1);
    expect(response.findings[0].title).toBe('Mock finding');
  });

  it('should report zero token usage because it never calls a provider', async () => {
    const response = await adapter.reviewCode({
      sourceCode: 'const total = 100;',
      programmingLanguage: 'TYPESCRIPT',
    });

    expect(response.usage).toEqual({ inputTokens: 0, outputTokens: 0 });
  });

  it('should not claim that actual AI analysis was performed', async () => {
    const response = await adapter.reviewCode({
      sourceCode: 'const total = 100;',
      programmingLanguage: 'TYPESCRIPT',
    });

    expect(response.summary).toContain('No actual AI analysis was performed');
  });
});

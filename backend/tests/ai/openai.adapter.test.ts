import { beforeEach, describe, expect, it, vi } from 'vitest';

const { responsesCreateMock } = vi.hoisted(() => ({
  responsesCreateMock: vi.fn(),
}));

vi.mock('openai', () => ({
  default: class {
    responses = {
      create: responsesCreateMock,
    };
  },
}));

import { OpenAIAdapter } from '../../src/ai/adapters/openai.adapter.js';

describe('OpenAIAdapter', () => {
  let adapter: OpenAIAdapter;

  const validResponse = {
    summary: 'The code has one potential bug.',
    fixedCode: 'if (user) { console.log(user); }',
    findings: [
      {
        category: 'BUG',
        severity: 'HIGH',
        title: 'Potential null access',
        description: 'The code may access a null value.',
        explanation: 'The value is not checked before use.',
        lineStart: 5,
        lineEnd: 5,
        locationUnverified: false,
        recommendation: 'Check the value before accessing it.',
        suggestedCode: null,
        guidelineIds: [],
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    adapter = new OpenAIAdapter('test-api-key', 'test-model');
  });

  it('should expose provider and model information', () => {
    expect(adapter.providerName).toBe('openai');
    expect(adapter.modelName).toBe('test-model');
  });

  it('should reject an empty API key', () => {
    expect(() => new OpenAIAdapter('', 'test-model')).toThrow('OpenAI API key is required');
  });

  it('should send a request and return a validated response', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: JSON.stringify(validResponse),
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result).toEqual(validResponse);
    expect(responsesCreateMock).toHaveBeenCalledOnce();
  });

  it('should reject an empty provider response', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: '',
    });

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('OpenAI returned an empty response');
  });

  it('should reject invalid JSON', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: 'not valid JSON',
    });

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('OpenAI returned invalid JSON');
  });

  it('should reject output that fails Zod validation', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: JSON.stringify({
        summary: 'Invalid finding',
        findings: [
          {
            category: 'UNKNOWN',
            severity: 'HIGH',
          },
        ],
      }),
    });

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow();
  });

  it('should propagate SDK errors', async () => {
    responsesCreateMock.mockRejectedValue(new Error('API unavailable'));

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('API unavailable');
  });

  it('should map provider usage to token counts', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: JSON.stringify(validResponse),
      usage: { input_tokens: 98, output_tokens: 33 },
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result.usage).toEqual({ inputTokens: 98, outputTokens: 33 });
  });

  it('should not report usage when the provider omits it', async () => {
    responsesCreateMock.mockResolvedValue({
      output_text: JSON.stringify(validResponse),
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result.usage).toBeUndefined();
  });
});

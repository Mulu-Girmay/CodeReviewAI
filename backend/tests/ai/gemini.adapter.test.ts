import { beforeEach, describe, expect, it, vi } from 'vitest';

const { generateContentMock } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
}));

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = {
      generateContent: generateContentMock,
    };
  },
}));

import { GeminiAdapter } from '../../src/ai/adapters/gemini.adapter.js';

describe('GeminiAdapter', () => {
  let adapter: GeminiAdapter;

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
    adapter = new GeminiAdapter('test-api-key', 'test-model');
  });

  it('should expose provider and model information', () => {
    expect(adapter.providerName).toBe('gemini');
    expect(adapter.modelName).toBe('test-model');
  });

  it('should reject an empty API key', () => {
    expect(() => new GeminiAdapter('', 'test-model')).toThrow('Gemini API key is required');
  });

  it('should send a request and return a validated response', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify(validResponse),
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result).toEqual(validResponse);
    expect(generateContentMock).toHaveBeenCalledOnce();
  });

  it('should reject an empty provider response', async () => {
    generateContentMock.mockResolvedValue({
      text: '',
    });

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('Gemini returned an empty response');
  });

  it('should reject invalid JSON', async () => {
    generateContentMock.mockResolvedValue({
      text: 'not valid JSON',
    });

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('Gemini returned invalid JSON');
  });

  it('should reject output that fails Zod validation', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({
        summary: 'Invalid finding',
        findings: [{ category: 'UNKNOWN' }],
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
    generateContentMock.mockRejectedValue(new Error('Gemini API unavailable'));

    await expect(
      adapter.reviewCode({
        sourceCode: 'const x = 1;',
        programmingLanguage: 'JAVASCRIPT',
      }),
    ).rejects.toThrow('Gemini API unavailable');
  });

  it('should map provider usage metadata to token counts', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify(validResponse),
      usageMetadata: {
        promptTokenCount: 120,
        candidatesTokenCount: 45,
        totalTokenCount: 165,
      },
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result.usage).toEqual({ inputTokens: 120, outputTokens: 45 });
  });

  it('should not report usage when the provider omits usage metadata', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify(validResponse),
    });

    const result = await adapter.reviewCode({
      sourceCode: 'const user = null;',
      programmingLanguage: 'JAVASCRIPT',
    });

    expect(result.usage).toBeUndefined();
  });
});

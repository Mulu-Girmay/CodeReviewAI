import { describe, expect, it } from 'vitest';

import { AIFindingSchema, AIReviewResponseSchema } from '../../src/ai/interfaces/ai.schema.js';

const validFinding = {
  category: 'BUG',
  severity: 'HIGH',
  title: 'Missing input validation',
  description: 'The function does not validate its inputs.',
  explanation: 'Invalid values could produce unexpected results.',
  lineStart: 1,
  lineEnd: 3,
  locationUnverified: false,
  recommendation: 'Validate the input values.',
  suggestedCode: 'if (price < 0) throw new Error("Invalid price");',
};

const validResponse = {
  summary: 'The code has one potential bug.',
  fixedCode: 'if (price < 0) throw new Error("Invalid price");',
  findings: [validFinding],
};

describe('AIFindingSchema', () => {
  it('should accept a valid finding', () => {
    expect(AIFindingSchema.safeParse(validFinding).success).toBe(true);
  });

  it('should reject an invalid severity', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      severity: 'VERY_HIGH',
    });

    expect(result.success).toBe(false);
  });

  it('should reject an empty title', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      title: '',
    });

    expect(result.success).toBe(false);
  });

  it('should reject mismatched line numbers', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      lineStart: null,
      lineEnd: 5,
    });

    expect(result.success).toBe(false);
  });

  it('should reject lineEnd smaller than lineStart', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      lineStart: 10,
      lineEnd: 5,
    });

    expect(result.success).toBe(false);
  });

  it('should accept null line numbers', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      lineStart: null,
      lineEnd: null,
    });

    expect(result.success).toBe(true);
  });

  it('should reject unexpected properties', () => {
    const result = AIFindingSchema.safeParse({
      ...validFinding,
      reviewId: 'some-id',
    });

    expect(result.success).toBe(false);
  });
});

describe('AIReviewResponseSchema', () => {
  it('should accept a valid AI response', () => {
    expect(AIReviewResponseSchema.safeParse(validResponse).success).toBe(true);
  });

  it('should accept an empty findings array', () => {
    const result = AIReviewResponseSchema.safeParse({
      summary: 'No significant issues were identified.',
      findings: [],
    });

    expect(result.success).toBe(true);
  });

  it('should reject a missing summary', () => {
    const result = AIReviewResponseSchema.safeParse({
      findings: [],
    });

    expect(result.success).toBe(false);
  });

  it('should accept null or whitespace-only fixedCode by normalizing to null', () => {
    const withNull = AIReviewResponseSchema.parse({
      summary: 'No changes needed.',
      fixedCode: null,
      findings: [],
    });
    const withBlank = AIReviewResponseSchema.parse({
      summary: 'No changes needed.',
      fixedCode: '   \n ',
      findings: [],
    });

    expect(withNull.fixedCode).toBeNull();
    expect(withBlank.fixedCode).toBeNull();
  });

  it('should reject an invalid finding', () => {
    const result = AIReviewResponseSchema.safeParse({
      summary: 'Review completed.',
      findings: [{ ...validFinding, category: 'UNKNOWN' }],
    });

    expect(result.success).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { validateFindingLocations } from '../../src/modules/reviews/review-location.validator.js';
import type { AIFinding } from '../../src/ai/interfaces/ai.types.js';

const createFinding = (overrides: Partial<AIFinding> = {}): AIFinding => ({
  category: 'BUG',
  severity: 'HIGH',
  title: 'Potential bug',
  description: 'Description',
  explanation: 'Explanation',
  lineStart: 1,
  lineEnd: 2,
  locationUnverified: false,
  recommendation: 'Fix the issue.',
  suggestedCode: null,
  ...overrides,
});

describe('validateFindingLocations', () => {
  it('should preserve a valid location', () => {
    const findings = [createFinding()];

    const result = validateFindingLocations(findings, 'const a = 1;\nconst b = 2;');

    expect(result[0].locationUnverified).toBe(false);
  });

  it('should mark an out-of-range location as unverified', () => {
    const findings = [
      createFinding({
        lineStart: 2,
        lineEnd: 10,
      }),
    ];

    const result = validateFindingLocations(findings, 'const a = 1;\nconst b = 2;');

    expect(result[0].locationUnverified).toBe(true);

    // Original line numbers are preserved.
    expect(result[0].lineStart).toBe(2);
    expect(result[0].lineEnd).toBe(10);
  });

  it('should preserve findings without line locations', () => {
    const findings = [
      createFinding({
        lineStart: null,
        lineEnd: null,
      }),
    ];

    const result = validateFindingLocations(findings, 'const a = 1;');

    expect(result[0].lineStart).toBeNull();
    expect(result[0].lineEnd).toBeNull();
    expect(result[0].locationUnverified).toBe(false);
  });

  it('should support Windows line endings', () => {
    const findings = [createFinding({ lineStart: 1, lineEnd: 3 })];

    const result = validateFindingLocations(findings, 'line 1\r\nline 2\r\nline 3');

    expect(result[0].locationUnverified).toBe(false);
  });

  it('should preserve an already unverified location', () => {
    const findings = [
      createFinding({
        locationUnverified: true,
      }),
    ];

    const result = validateFindingLocations(findings, 'line 1\nline 2');

    expect(result[0].locationUnverified).toBe(true);
  });

  it('should return an empty array when there are no findings', () => {
    expect(validateFindingLocations([], 'const a = 1;')).toEqual([]);
  });
});

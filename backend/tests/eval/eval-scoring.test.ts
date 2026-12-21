import { describe, expect, it } from 'vitest';
import {
  findingMatchesExpected,
  matchFindingsToExpected,
  scoreSnippet,
  summarizeScores,
} from '../../src/eval/eval-scoring.js';
import type { EvalSnippet } from '../../src/eval/eval-dataset.js';

const issue = {
  category: 'SECURITY' as const,
  lineStart: 4,
  lineEnd: 4,
  note: 'expected issue',
};

const snippet = (overrides: Partial<EvalSnippet> = {}): EvalSnippet => ({
  id: 'snippet-1',
  language: 'JAVASCRIPT',
  code: 'line1\nline2\nline3\nline4\nline5\n',
  expected: [issue],
  ...overrides,
});

describe('findingMatchesExpected', () => {
  it('matches an identical category with overlapping lines', () => {
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 4, lineEnd: 4 }, issue)).toBe(
      true,
    );
  });

  it('tolerates a one-line offset in both directions', () => {
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 3, lineEnd: 3 }, issue)).toBe(
      true,
    );
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 5, lineEnd: 5 }, issue)).toBe(
      true,
    );
  });

  it('rejects findings more than one line away', () => {
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 2, lineEnd: 2 }, issue)).toBe(
      false,
    );
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 6, lineEnd: 6 }, issue)).toBe(
      false,
    );
  });

  it('rejects a different category even with perfect lines', () => {
    expect(findingMatchesExpected({ category: 'BUG', lineStart: 4, lineEnd: 4 }, issue)).toBe(
      false,
    );
  });

  it('rejects findings without a verified location', () => {
    expect(
      findingMatchesExpected({ category: 'SECURITY', lineStart: null, lineEnd: null }, issue),
    ).toBe(false);
  });

  it('rejects inverted finding ranges', () => {
    expect(findingMatchesExpected({ category: 'SECURITY', lineStart: 6, lineEnd: 2 }, issue)).toBe(
      false,
    );
  });
});

describe('matchFindingsToExpected', () => {
  it('matches each expected issue to at most one finding', () => {
    const { matchedFindingIndices, matchedIssueIndices } = matchFindingsToExpected(
      [
        { category: 'SECURITY', lineStart: 4, lineEnd: 4 },
        { category: 'SECURITY', lineStart: 4, lineEnd: 4 },
      ],
      [issue],
    );

    expect(matchedFindingIndices).toEqual([0]);
    expect(matchedIssueIndices).toEqual([0]);
  });

  it('returns empty matches for clean snippets without findings', () => {
    expect(matchFindingsToExpected([], [])).toEqual({
      matchedFindingIndices: [],
      matchedIssueIndices: [],
    });
  });
});

describe('scoreSnippet', () => {
  it('counts matches, false positives, and misses', () => {
    const score = scoreSnippet(snippet(), [
      { category: 'SECURITY', lineStart: 3, lineEnd: 3 },
      { category: 'BUG', lineStart: 1, lineEnd: 1 },
    ]);

    expect(score).toMatchObject({
      snippetId: 'snippet-1',
      language: 'JAVASCRIPT',
      isClean: false,
      reportedFindings: 2,
      matchedFindings: 1,
      expectedIssues: 1,
      matchedIssues: 1,
      falsePositives: 1,
      missedIssues: 0,
    });
  });

  it('marks snippets without expected issues as clean controls', () => {
    const score = scoreSnippet(snippet({ expected: [] }), [
      { category: 'BUG', lineStart: 1, lineEnd: 1 },
    ]);

    expect(score.isClean).toBe(true);
    expect(score.falsePositives).toBe(1);
  });
});

describe('summarizeScores', () => {
  it('aggregates precision, recall, clean false positives, and per-language rows', () => {
    const scores = [
      scoreSnippet(snippet({ language: 'JAVASCRIPT' }), [
        { category: 'SECURITY', lineStart: 4, lineEnd: 4 },
        { category: 'BUG', lineStart: 1, lineEnd: 1 },
      ]),
      scoreSnippet(snippet({ id: 'snippet-2', language: 'GO', expected: [] }), [
        { category: 'PERFORMANCE', lineStart: 1, lineEnd: 1 },
      ]),
    ];

    const summary = summarizeScores(scores);

    expect(summary).toMatchObject({
      totalSnippets: 2,
      cleanSnippets: 1,
      totalFindings: 3,
      matchedFindings: 1,
      totalExpectedIssues: 1,
      matchedExpectedIssues: 1,
      precision: 1 / 3,
      recall: 1,
      cleanSnippetFalsePositives: 1,
    });
    expect(summary.cleanSnippetIdsWithFalsePositives).toEqual(['snippet-2']);
    expect(summary.perLanguage.map((row) => row.language)).toEqual(['JAVASCRIPT', 'GO']);
    expect(summary.perLanguage[0]).toMatchObject({
      reportedFindings: 2,
      matchedFindings: 1,
      expectedIssues: 1,
      matchedIssues: 1,
      falsePositives: 1,
      precision: 0.5,
    });
  });

  it('reports zero precision and recall when nothing is reported or expected', () => {
    const summary = summarizeScores([scoreSnippet(snippet({ expected: [] }), [])]);

    expect(summary.precision).toBe(0);
    expect(summary.recall).toBe(0);
    expect(summary.totalFindings).toBe(0);
    expect(summary.totalExpectedIssues).toBe(0);
  });
});

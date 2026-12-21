import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  countSourceLines,
  evalSnippetSchema,
  loadEvalDataset,
  validateEvalDataset,
} from '../../src/eval/eval-dataset.js';
import { ProgrammingLanguage } from '../../src/generated/prisma/enums.js';

const datasetDirectory = path.resolve('eval/dataset');

describe('eval dataset', () => {
  const snippets = loadEvalDataset(datasetDirectory);
  const validationErrors = validateEvalDataset(snippets);

  it('parses every dataset file against the strict snippet schema', () => {
    expect(snippets.length).toBeGreaterThanOrEqual(36);

    for (const snippet of snippets) {
      expect(() => evalSnippetSchema.parse(snippet)).not.toThrow();
    }
  });

  it('provides at least eight clean snippets with no expected issues', () => {
    const clean = snippets.filter((snippet) => snippet.expected.length === 0);

    expect(clean.length).toBeGreaterThanOrEqual(8);
    for (const snippet of clean) {
      expect(snippet.expected).toEqual([]);
    }
  });

  it('covers every supported programming language', () => {
    const languages = new Set(snippets.map((snippet) => snippet.language));

    for (const language of Object.values(ProgrammingLanguage)) {
      expect(languages.has(language)).toBe(true);
    }
  });

  it('keeps snippet ids unique', () => {
    const ids = snippets.map((snippet) => snippet.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps every expected line range inside its snippet', () => {
    const offenders: string[] = [];

    for (const snippet of snippets) {
      const lineCount = countSourceLines(snippet.code);

      for (const expectedIssue of snippet.expected) {
        if (
          expectedIssue.lineStart < 1 ||
          expectedIssue.lineEnd < expectedIssue.lineStart ||
          expectedIssue.lineEnd > lineCount
        ) {
          offenders.push(
            `${snippet.id}: ${expectedIssue.lineStart}-${expectedIssue.lineEnd} of ${lineCount}`,
          );
        }
      }
    }

    expect(offenders).toEqual([]);
  });

  it('passes dataset validation without errors', () => {
    expect(validationErrors).toEqual([]);
  });

  it('reports structural problems instead of hiding them', () => {
    const errors = validateEvalDataset([
      {
        id: 'broken',
        language: ProgrammingLanguage.GO,
        code: 'package main\n',
        expected: [{ category: 'BUG', lineStart: 9, lineEnd: 12 }],
      },
    ]);

    expect(errors).toEqual(
      expect.arrayContaining([
        'Dataset is missing snippets for language JAVASCRIPT',
        expect.stringContaining('broken: expected issue 0 references lines outside the snippet'),
        expect.stringContaining('snippets, at least 36 required'),
        expect.stringContaining('clean snippets, at least 8 required'),
      ]),
    );
  });
});

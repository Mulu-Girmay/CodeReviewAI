import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { FindingCategory, ProgrammingLanguage } from '../generated/prisma/enums.js';

export const evalExpectedIssueSchema = z
  .object({
    category: z.enum(FindingCategory),
    lineStart: z.number().int().positive(),
    lineEnd: z.number().int().positive(),
    note: z.string().optional(),
  })
  .strict();

export const evalSnippetSchema = z
  .object({
    id: z.string().trim().min(1),
    language: z.enum(ProgrammingLanguage),
    code: z.string().min(1),
    expected: z.array(evalExpectedIssueSchema),
  })
  .strict();

export type EvalExpectedIssue = z.infer<typeof evalExpectedIssueSchema>;

export type EvalSnippet = z.infer<typeof evalSnippetSchema>;

export const countSourceLines = (code: string): number => code.split(/\r\n|\n|\r/).length;

/**
 * Loads every JSON file in the dataset directory (sorted by file name so runs are
 * reproducible) and validates each snippet against the strict schema.
 */
export function loadEvalDataset(datasetDirectory: string): EvalSnippet[] {
  const fileNames = readdirSync(datasetDirectory)
    .filter((fileName) => fileName.endsWith('.json'))
    .sort();

  const snippets: EvalSnippet[] = [];

  for (const fileName of fileNames) {
    const raw = readFileSync(path.join(datasetDirectory, fileName), 'utf8');
    const parsed: unknown = JSON.parse(raw);
    const result = z.array(evalSnippetSchema).safeParse(parsed);

    if (!result.success) {
      throw new Error(`Invalid dataset file ${fileName}: ${result.error.message}`);
    }

    snippets.push(...result.data);
  }

  return snippets;
}

/**
 * Cross-checks the dataset beyond schema validity: unique ids, expected line ranges
 * that fit inside the snippet, ordered ranges, and coverage requirements for the
 * harness (all languages, enough snippets, enough clean snippets).
 */
export function validateEvalDataset(
  snippets: EvalSnippet[],
  requirements?: { minimumSnippets?: number; minimumCleanSnippets?: number },
): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const languages = new Set(snippets.map((snippet) => snippet.language));

  for (const snippet of snippets) {
    if (seenIds.has(snippet.id)) {
      errors.push(`Duplicate snippet id: ${snippet.id}`);
    }
    seenIds.add(snippet.id);

    const lineCount = countSourceLines(snippet.code);

    for (const [index, issue] of snippet.expected.entries()) {
      if (issue.lineEnd < issue.lineStart) {
        errors.push(`${snippet.id}: expected issue ${index} has lineEnd before lineStart`);
      }

      if (issue.lineStart > lineCount || issue.lineEnd > lineCount) {
        errors.push(
          `${snippet.id}: expected issue ${index} references lines outside the snippet (${issue.lineStart}-${issue.lineEnd} of ${lineCount})`,
        );
      }
    }
  }

  for (const language of Object.values(ProgrammingLanguage)) {
    if (!languages.has(language)) {
      errors.push(`Dataset is missing snippets for language ${language}`);
    }
  }

  const cleanCount = snippets.filter((snippet) => snippet.expected.length === 0).length;
  const minimumSnippets = requirements?.minimumSnippets ?? 36;
  const minimumCleanSnippets = requirements?.minimumCleanSnippets ?? 8;

  if (snippets.length < minimumSnippets) {
    errors.push(`Dataset has ${snippets.length} snippets, at least ${minimumSnippets} required`);
  }

  if (cleanCount < minimumCleanSnippets) {
    errors.push(
      `Dataset has ${cleanCount} clean snippets, at least ${minimumCleanSnippets} required`,
    );
  }

  return errors;
}

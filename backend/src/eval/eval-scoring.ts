import type { ProgrammingLanguage } from '../generated/prisma/enums.js';
import type { EvalSnippet } from './eval-dataset.js';

export type EvalReportedFinding = {
  category: string;
  lineStart: number | null;
  lineEnd: number | null;
};

export type EvalExpectedIssue = EvalSnippet['expected'][number];

/**
 * A reported finding matches an expected issue when the category is identical and the
 * line ranges overlap once both sides are expanded by one line (the "+/- 1 line"
 * tolerance models slightly different line anchoring by the reviewer).
 */
export function findingMatchesExpected(
  finding: EvalReportedFinding,
  issue: EvalExpectedIssue,
): boolean {
  if (finding.category !== issue.category) return false;
  if (finding.lineStart === null || finding.lineEnd === null) return false;
  if (finding.lineEnd < finding.lineStart) return false;

  return finding.lineStart - 1 <= issue.lineEnd && issue.lineStart - 1 <= finding.lineEnd;
}

/**
 * Greedy one-to-one matching between reported findings and expected issues.
 * Returns the indices of findings and issues that were paired.
 */
export function matchFindingsToExpected(
  findings: EvalReportedFinding[],
  expected: EvalExpectedIssue[],
): { matchedFindingIndices: number[]; matchedIssueIndices: number[] } {
  const matchedFindingIndices: number[] = [];
  const matchedIssueIndices: number[] = [];
  const takenIssues = new Set<number>();

  findings.forEach((finding, findingIndex) => {
    const issueIndex = expected.findIndex(
      (issue, index) => !takenIssues.has(index) && findingMatchesExpected(finding, issue),
    );

    if (issueIndex !== -1) {
      takenIssues.add(issueIndex);
      matchedFindingIndices.push(findingIndex);
      matchedIssueIndices.push(issueIndex);
    }
  });

  return { matchedFindingIndices, matchedIssueIndices };
}

export type SnippetScore = {
  snippetId: string;
  language: ProgrammingLanguage;
  isClean: boolean;
  reportedFindings: number;
  matchedFindings: number;
  expectedIssues: number;
  matchedIssues: number;
  falsePositives: number;
  missedIssues: number;
};

export function scoreSnippet(snippet: EvalSnippet, findings: EvalReportedFinding[]): SnippetScore {
  const { matchedFindingIndices, matchedIssueIndices } = matchFindingsToExpected(
    findings,
    snippet.expected,
  );

  return {
    snippetId: snippet.id,
    language: snippet.language,
    isClean: snippet.expected.length === 0,
    reportedFindings: findings.length,
    matchedFindings: matchedFindingIndices.length,
    expectedIssues: snippet.expected.length,
    matchedIssues: matchedIssueIndices.length,
    falsePositives: findings.length - matchedFindingIndices.length,
    missedIssues: snippet.expected.length - matchedIssueIndices.length,
  };
}

export type LanguageScore = SnippetScore & {
  precision: number;
  recall: number;
};

export type EvalScoreSummary = {
  totalSnippets: number;
  cleanSnippets: number;
  totalFindings: number;
  matchedFindings: number;
  totalExpectedIssues: number;
  matchedExpectedIssues: number;
  precision: number;
  recall: number;
  cleanSnippetFalsePositives: number;
  cleanSnippetIdsWithFalsePositives: string[];
  perLanguage: LanguageScore[];
};

const ratio = (numerator: number, denominator: number): number =>
  denominator === 0 ? 0 : numerator / denominator;

/**
 * Aggregates per-snippet scores into overall precision/recall, per-language rows, and
 * false-positive counts for clean snippets (the false-positive rate of the reviewer).
 */
export function summarizeScores(snippetScores: SnippetScore[]): EvalScoreSummary {
  const totalFindings = snippetScores.reduce((sum, score) => sum + score.reportedFindings, 0);
  const matchedFindings = snippetScores.reduce((sum, score) => sum + score.matchedFindings, 0);
  const totalExpectedIssues = snippetScores.reduce((sum, score) => sum + score.expectedIssues, 0);
  const matchedExpectedIssues = snippetScores.reduce((sum, score) => sum + score.matchedIssues, 0);

  const cleanScores = snippetScores.filter((score) => score.isClean);
  const cleanWithFalsePositives = cleanScores.filter((score) => score.falsePositives > 0);

  const languageOrder = Array.from(new Set(snippetScores.map((score) => score.language)));

  const perLanguage: LanguageScore[] = languageOrder.map((language) => {
    const rows = snippetScores.filter((score) => score.language === language);
    const reported = rows.reduce((sum, score) => sum + score.reportedFindings, 0);
    const matched = rows.reduce((sum, score) => sum + score.matchedFindings, 0);
    const expected = rows.reduce((sum, score) => sum + score.expectedIssues, 0);
    const matchedIssues = rows.reduce((sum, score) => sum + score.matchedIssues, 0);

    return {
      snippetId: language,
      language,
      isClean: false,
      reportedFindings: reported,
      matchedFindings: matched,
      expectedIssues: expected,
      matchedIssues: matchedIssues,
      falsePositives: reported - matched,
      missedIssues: expected - matchedIssues,
      precision: ratio(matched, reported),
      recall: ratio(matchedIssues, expected),
    };
  });

  return {
    totalSnippets: snippetScores.length,
    cleanSnippets: cleanScores.length,
    totalFindings,
    matchedFindings,
    totalExpectedIssues,
    matchedExpectedIssues,
    precision: ratio(matchedFindings, totalFindings),
    recall: ratio(matchedExpectedIssues, totalExpectedIssues),
    cleanSnippetFalsePositives: cleanWithFalsePositives.reduce(
      (sum, score) => sum + score.falsePositives,
      0,
    ),
    cleanSnippetIdsWithFalsePositives: cleanWithFalsePositives.map((score) => score.snippetId),
    perLanguage,
  };
}

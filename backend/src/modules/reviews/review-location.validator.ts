import type { AIFinding } from '../../ai/interfaces/ai.types.js';

/**
 * Checks AI-generated finding locations against the submitted source code.
 *
 * Findings with out-of-range locations are preserved, but marked
 * as unverified so the frontend does not highlight those locations.
 */
export function validateFindingLocations(findings: AIFinding[], sourceCode: string): AIFinding[] {
  const lineCount = sourceCode.split(/\r\n|\n|\r/).length;

  return findings.map((finding) => {
    // Findings without a reported location need no range check.
    if (finding.lineStart === null || finding.lineEnd === null) {
      return finding;
    }

    const locationIsValid = finding.lineStart <= lineCount && finding.lineEnd <= lineCount;

    if (!locationIsValid) {
      return {
        ...finding,
        locationUnverified: true,
      };
    }

    return finding;
  });
}

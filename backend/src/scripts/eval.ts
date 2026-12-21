import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { env } from '../config/environment.js';
import { GeminiAdapter } from '../ai/adapters/gemini.adapter.js';
import { MockAIAdapter } from '../ai/adapters/mock.adapter.js';
import { OpenAIAdapter } from '../ai/adapters/openai.adapter.js';
import { AIGateway } from '../ai/gateway/ai.gateway.js';
import { retrieveGuidelines } from '../ai/rag/retriever.js';
import { loadEvalDataset, validateEvalDataset } from '../eval/eval-dataset.js';
import { scoreSnippet, summarizeScores, type EvalReportedFinding } from '../eval/eval-scoring.js';
import { createReviewAIService } from '../modules/reviews/review-ai.service.js';

type EvalOptions = {
  provider: 'mock' | 'gemini' | 'openai';
  rag: 'on' | 'off';
  limit?: number;
  out?: string;
  delayMs: number;
};

function parseOptions(argv: string[]): EvalOptions {
  const readFlag = (name: string): string | undefined => {
    const prefix = `--${name}=`;
    const exact = `--${name}`;
    for (let index = 0; index < argv.length; index += 1) {
      const argument = argv[index];
      if (argument.startsWith(prefix)) return argument.slice(prefix.length);
      if (argument === exact) return argv[index + 1];
    }
    return undefined;
  };

  const provider = readFlag('provider') ?? 'mock';
  if (provider !== 'mock' && provider !== 'gemini' && provider !== 'openai') {
    throw new Error(`Unsupported --provider value: ${provider}`);
  }

  const rag = readFlag('rag') ?? 'off';
  if (rag !== 'on' && rag !== 'off') {
    throw new Error(`Unsupported --rag value: ${rag} (use "on" or "off")`);
  }

  const rawLimit = readFlag('limit');
  const limit = rawLimit === undefined ? undefined : Number.parseInt(rawLimit, 10);
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
    throw new Error(`Unsupported --limit value: ${rawLimit}`);
  }

  const rawDelay = readFlag('delay');
  const delayMs = rawDelay === undefined ? 1_000 : Number.parseInt(rawDelay, 10);
  if (!Number.isInteger(delayMs) || delayMs < 0) {
    throw new Error(`Unsupported --delay value: ${rawDelay}`);
  }

  return {
    provider,
    rag,
    limit,
    out: readFlag('out'),
    delayMs,
  };
}

function createEvalGateway(provider: EvalOptions['provider']): AIGateway {
  if (provider === 'mock') {
    // The mock provider intentionally needs no API key so the harness itself is testable.
    return new AIGateway(new MockAIAdapter());
  }

  if (provider === 'gemini') {
    if (!env.GEMINI_API_KEY?.trim()) {
      throw new Error('GEMINI_API_KEY is required for --provider gemini');
    }
    return new AIGateway(
      new GeminiAdapter(env.GEMINI_API_KEY, env.GEMINI_MODEL, env.AI_TIMEOUT_MS),
    );
  }

  if (!env.OPENAI_API_KEY?.trim()) {
    throw new Error('OPENAI_API_KEY is required for --provider openai');
  }
  return new AIGateway(new OpenAIAdapter(env.OPENAI_API_KEY, env.OPENAI_MODEL, env.AI_TIMEOUT_MS));
}

const sleep = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  const datasetDirectory = path.resolve('eval/dataset');
  const dataset = loadEvalDataset(datasetDirectory);

  const datasetErrors = validateEvalDataset(dataset);
  if (datasetErrors.length > 0) {
    throw new Error(`Dataset validation failed:\n${datasetErrors.join('\n')}`);
  }

  const selected = options.limit === undefined ? dataset : dataset.slice(0, options.limit);
  const gateway = createEvalGateway(options.provider);
  const retrieve =
    options.rag === 'on'
      ? retrieveGuidelines
      : async () => {
          // RAG disabled: behave as though retrieval found nothing.
          return [];
        };
  const service = createReviewAIService(gateway, retrieve);

  const failures: Array<{ id: string; error: string }> = [];
  const results: Array<
    ReturnType<typeof scoreSnippet> & {
      provider?: string;
      model?: string;
      usage?: { inputTokens: number; outputTokens: number };
    }
  > = [];

  console.log(
    `Evaluating ${selected.length} snippets with provider=${options.provider}, rag=${options.rag}, delayMs=${options.delayMs}`,
  );

  for (const [index, snippet] of selected.entries()) {
    process.stdout.write(`[${index + 1}/${selected.length}] ${snippet.id} ... `);

    try {
      const analysis = await service.analyzeReview({
        sourceCode: snippet.code,
        programmingLanguage: snippet.language,
      });

      const findings: EvalReportedFinding[] = analysis.findings.map((finding) => ({
        category: finding.category,
        lineStart: finding.lineStart,
        lineEnd: finding.lineEnd,
      }));

      results.push({
        ...scoreSnippet(snippet, findings),
        usage: analysis.usage,
        provider: analysis.provider,
        model: analysis.model,
      });
      console.log('done');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push({ id: snippet.id, error: message });
      // Score the failed snippet as "no findings reported" so totals stay comparable.
      results.push(scoreSnippet(snippet, []));
      console.log(`failed (${message})`);
    }

    // Sequential calls with a delay respect free-tier provider rate limits.
    if (index < selected.length - 1 && options.delayMs > 0) {
      await sleep(options.delayMs);
    }
  }

  const summary = summarizeScores(results);

  const languageColumnWidth = 12;
  console.log('');
  console.log('Language       Snippets  Findings  Matched  Expected  Matched  Precision  Recall');
  for (const row of summary.perLanguage) {
    const snippetCount = results.filter((score) => score.language === row.language).length;
    console.log(
      row.language.padEnd(languageColumnWidth),
      String(snippetCount).padStart(8),
      String(row.reportedFindings).padStart(9),
      String(row.matchedFindings).padStart(8),
      String(row.expectedIssues).padStart(9),
      String(row.matchedIssues).padStart(8),
      row.precision.toFixed(2).padStart(10),
      row.recall.toFixed(2).padStart(8),
    );
  }
  console.log('');
  console.log(`Snippets evaluated : ${summary.totalSnippets}`);
  console.log(`Clean snippets     : ${summary.cleanSnippets}`);
  console.log(
    `Precision         : ${summary.precision.toFixed(3)} (${summary.matchedFindings}/${summary.totalFindings} findings)`,
  );
  console.log(
    `Recall            : ${summary.recall.toFixed(3)} (${summary.matchedExpectedIssues}/${summary.totalExpectedIssues} expected issues)`,
  );
  console.log(
    `Clean false pos.  : ${summary.cleanSnippetFalsePositives} (${summary.cleanSnippetIdsWithFalsePositives.join(', ') || 'none'})`,
  );
  console.log(`Provider failures : ${failures.length}`);

  const output = {
    generatedAt: new Date().toISOString(),
    options,
    summary,
    results,
    failures,
  };

  const defaultName = `eval-${options.provider}-rag-${options.rag}-${Date.now()}.json`;
  const outputPath = options.out
    ? path.resolve(options.out)
    : path.resolve('eval/results', defaultName);

  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Results written to ${outputPath}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

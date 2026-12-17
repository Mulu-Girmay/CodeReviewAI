import { env } from '../../config/environment.js';
import logger from '../../infrastructure/logger/winston.js';
import { createEmbedder, type Embedder } from './embedder.js';
import { listChunks } from './knowledge.repository.js';
import type { RetrievedGuideline } from './rag.types.js';
import { cosineSimilarity } from './vector-math.js';

export type RetrievalRequest = { sourceCode: string; programmingLanguage: string };

let embedder: Embedder | undefined;

export async function retrieveGuidelines(request: RetrievalRequest): Promise<RetrievedGuideline[]> {
  if (!env.RAG_ENABLED) return [];

  try {
    // 1. Load the rules and keep the ones for this language.
    const chunks = (await listChunks()).filter(
      (chunk) =>
        chunk.languages.length === 0 ||
        chunk.languages.some((l) => l === request.programmingLanguage),
    );
    if (chunks.length === 0) return [];

    // 2. Turn the submitted code into a vector (only the first part of long files).
    embedder ??= createEmbedder();
    const queryVector = await embedder.embed(request.sourceCode.slice(0, 6000), 'query');

    // 3. Score every rule, drop weak matches, keep the best few.
    const scored = chunks
      .filter(
        (chunk) =>
          chunk.embeddingModel === embedder?.modelName &&
          chunk.embedding.length === queryVector.length,
      )
      .map((chunk) => ({ chunk, score: cosineSimilarity(queryVector, chunk.embedding) }))
      .sort((a, b) => b.score - a.score);

    // Logging the best scores helps you choose RAG_MIN_SCORE.
    logger.info('RAG scores', {
      top: scored.slice(0, 3).map((s) => ({ ruleId: s.chunk.ruleId, score: +s.score.toFixed(3) })),
    });

    return scored
      .filter(({ score }) => score >= env.RAG_MIN_SCORE)
      .slice(0, env.RAG_TOP_K)
      .map(({ chunk, score }) => ({
        ruleId: chunk.ruleId,
        title: chunk.title,
        category: chunk.category,
        content: chunk.content,
        score,
      }));
  } catch (error) {
    // RAG is an extra. If it breaks, the review must still work without it.
    logger.warn('RAG failed; continuing without guidelines', {
      error: error instanceof Error ? error.message : String(error),
    });
    return [];
  }
}

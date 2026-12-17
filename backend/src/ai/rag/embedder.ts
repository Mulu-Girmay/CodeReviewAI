import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/environment.js';

// "document" = a rule being stored, "query" = the submitted code being searched for.
// The model is trained to put a query close to the documents that answer it.
export type EmbeddingTask = 'document' | 'query';

export interface Embedder {
  readonly modelName: string;
  embed(text: string, task: EmbeddingTask): Promise<number[]>;
}

export function createEmbedder(): Embedder {
  if (!env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is required for embeddings');
  }

  const client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  return {
    modelName: env.EMBEDDING_MODEL,

    async embed(text, task) {
      const response = await client.models.embedContent({
        model: env.EMBEDDING_MODEL,
        contents: text,
        config: {
          taskType: task === 'document' ? 'RETRIEVAL_DOCUMENT' : 'CODE_RETRIEVAL_QUERY',
          outputDimensionality: env.EMBEDDING_DIMENSIONS,
          abortSignal: AbortSignal.timeout(15_000),
        },
      });

      const values = response.embeddings?.[0]?.values;
      if (!values || values.length === 0) {
        throw new Error('Gemini returned an empty embedding');
      }
      return values;
    },
  };
}

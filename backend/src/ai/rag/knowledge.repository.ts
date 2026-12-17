import { prisma } from '../../infrastructure/database/db.js';
import type { RagCategory, RagLanguage, StoredChunk } from './rag.types.js';

export async function listChunks(): Promise<StoredChunk[]> {
  const rows = await prisma.knowledgeChunk.findMany({ orderBy: { ruleId: 'asc' } });

  return rows.map((row) => ({
    ruleId: row.ruleId,
    title: row.title,
    category: row.category as RagCategory,
    languages: row.languages as RagLanguage[],
    externalRefs: row.externalRefs,
    content: row.content,
    contentHash: row.contentHash,
    embeddingModel: row.embeddingModel,
    embedding: row.embedding,
  }));
}

export async function upsertChunk(chunk: StoredChunk): Promise<void> {
  const data = {
    title: chunk.title,
    category: chunk.category,
    languages: chunk.languages,
    externalRefs: chunk.externalRefs,
    content: chunk.content,
    contentHash: chunk.contentHash,
    embeddingModel: chunk.embeddingModel,
    embedding: chunk.embedding,
  };

  await prisma.knowledgeChunk.upsert({
    where: { ruleId: chunk.ruleId },
    create: { ruleId: chunk.ruleId, ...data },
    update: data,
  });
}

// Removes rules that no longer exist in the knowledge folder.
export async function deleteMissing(keepRuleIds: string[]): Promise<number> {
  const result = await prisma.knowledgeChunk.deleteMany({
    where: { ruleId: { notIn: keepRuleIds } },
  });
  return result.count;
}

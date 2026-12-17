import { createHash } from 'node:crypto';
import path from 'node:path';
import { createEmbedder } from '../ai/rag/embedder.js';
import { deleteMissing, listChunks, upsertChunk } from '../ai/rag/knowledge.repository.js';
import { loadKnowledgeRules } from '../ai/rag/knowledge-loader.js';
import { prisma } from '../infrastructure/database/db.js';

async function main() {
  const rules = await loadKnowledgeRules(path.resolve('knowledge'));
  const embedder = createEmbedder();
  const existing = new Map((await listChunks()).map((chunk) => [chunk.ruleId, chunk]));
  let embedded = 0;

  for (const rule of rules) {
    // The hash changes when the rule text or the embedding model changes.
    const contentHash = createHash('sha256')
      .update(JSON.stringify([rule, embedder.modelName]))
      .digest('hex');

    if (existing.get(rule.ruleId)?.contentHash === contentHash) continue; // unchanged: skip the API call

    const embedding = await embedder.embed(`${rule.title}\n${rule.content}`, 'document');
    await upsertChunk({ ...rule, contentHash, embeddingModel: embedder.modelName, embedding });
    embedded++;
  }

  const removed = await deleteMissing(rules.map((rule) => rule.ruleId));
  console.log(`${rules.length} rules, ${embedded} embedded, ${removed} removed`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

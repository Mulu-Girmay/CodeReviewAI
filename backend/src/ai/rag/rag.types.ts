export type RagCategory = 'BUG' | 'SECURITY' | 'PERFORMANCE' | 'CODE_QUALITY';
export type RagLanguage = 'JAVASCRIPT' | 'TYPESCRIPT' | 'PYTHON' | 'JAVA' | 'CSHARP' | 'GO';

// A rule as written in a knowledge file.
export type KnowledgeRule = {
  ruleId: string;
  title: string;
  category: RagCategory;
  languages: RagLanguage[]; // empty array = applies to every language
  externalRefs: string[];
  content: string;
};

// A rule as stored in the database, together with its embedding.
export type StoredChunk = KnowledgeRule & {
  contentHash: string;
  embeddingModel: string;
  embedding: number[];
};

// A rule picked for one review, with its similarity score.
export type RetrievedGuideline = {
  ruleId: string;
  title: string;
  category: RagCategory;
  content: string;
  score: number;
};

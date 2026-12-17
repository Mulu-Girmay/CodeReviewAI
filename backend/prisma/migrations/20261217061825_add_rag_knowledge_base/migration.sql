-- AlterTable
ALTER TABLE "Finding" ADD COLUMN     "guidelineRefs" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" UUID NOT NULL,
    "ruleId" VARCHAR(64) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "category" "FindingCategory" NOT NULL,
    "languages" "ProgrammingLanguage"[],
    "externalRefs" TEXT[],
    "content" TEXT NOT NULL,
    "contentHash" VARCHAR(64) NOT NULL,
    "embeddingModel" VARCHAR(100) NOT NULL,
    "embedding" DOUBLE PRECISION[],
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeChunk_ruleId_key" ON "KnowledgeChunk"("ruleId");

-- CreateIndex
CREATE INDEX "KnowledgeChunk_category_idx" ON "KnowledgeChunk"("category");

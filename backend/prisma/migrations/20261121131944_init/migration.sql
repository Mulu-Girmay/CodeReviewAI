-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('DEVELOPER', 'ADMINISTRATOR');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('PENDING_VERIFICATION', 'ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "InputType" AS ENUM ('PASTE', 'FILE_UPLOAD');

-- CreateEnum
CREATE TYPE "ProgrammingLanguage" AS ENUM ('JAVASCRIPT', 'TYPESCRIPT', 'PYTHON', 'JAVA', 'CSHARP', 'GO');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FailureReason" AS ENUM ('PROVIDERS_UNAVAILABLE', 'TIMEOUT', 'INVALID_AI_RESPONSE', 'INTERNAL_ERROR');

-- CreateEnum
CREATE TYPE "FindingCategory" AS ENUM ('BUG', 'SECURITY', 'PERFORMANCE', 'CODE_QUALITY');

-- CreateEnum
CREATE TYPE "FindingSeverity" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO');

-- CreateEnum
CREATE TYPE "ProviderRequestStatus" AS ENUM ('SUCCESS', 'FAILURE');

-- CreateEnum
CREATE TYPE "ProviderErrorCategory" AS ENUM ('AUTHENTICATION', 'RATE_LIMIT', 'TIMEOUT', 'NETWORK', 'INVALID_RESPONSE', 'PROVIDER_ERROR', 'UNKNOWN');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'DEVELOPER',
    "status" "UserStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "emailVerifiedAt" TIMESTAMPTZ(6),
    "emailVerificationTokenHash" VARCHAR(255),
    "emailVerificationExpiresAt" TIMESTAMPTZ(6),
    "privacyAcceptedAt" TIMESTAMPTZ(6),
    "privacyPolicyVersion" VARCHAR(50),
    "failedLoginCount" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" TIMESTAMPTZ(6),
    "lastLoginAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "inputType" "InputType" NOT NULL,
    "fileName" VARCHAR(255),
    "programmingLanguage" "ProgrammingLanguage" NOT NULL,
    "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
    "contentHash" VARCHAR(64) NOT NULL,
    "lineCount" INTEGER NOT NULL,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "summary" TEXT,
    "provider" VARCHAR(100),
    "model" VARCHAR(150),
    "promptVersion" VARCHAR(50),
    "failureReason" "FailureReason",
    "failureMessage" TEXT,
    "startedAt" TIMESTAMPTZ(6),
    "finishedAt" TIMESTAMPTZ(6),
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewSource" (
    "reviewId" UUID NOT NULL,
    "sourceCode" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewSource_pkey" PRIMARY KEY ("reviewId")
);

-- CreateTable
CREATE TABLE "Finding" (
    "id" UUID NOT NULL,
    "reviewId" UUID NOT NULL,
    "category" "FindingCategory" NOT NULL,
    "severity" "FindingSeverity" NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "lineStart" INTEGER,
    "lineEnd" INTEGER,
    "locationUnverified" BOOLEAN NOT NULL DEFAULT false,
    "recommendation" TEXT NOT NULL,
    "suggestedCode" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Finding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewStatusHistory" (
    "id" UUID NOT NULL,
    "reviewId" UUID NOT NULL,
    "previousStatus" "ReviewStatus",
    "newStatus" "ReviewStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderActivity" (
    "id" UUID NOT NULL,
    "reviewId" UUID,
    "provider" VARCHAR(100) NOT NULL,
    "model" VARCHAR(150) NOT NULL,
    "attemptNumber" INTEGER NOT NULL,
    "requestStatus" "ProviderRequestStatus" NOT NULL,
    "inputTokens" BIGINT,
    "outputTokens" BIGINT,
    "latencyMs" INTEGER,
    "errorCategory" "ProviderErrorCategory",
    "errorMessage" VARCHAR(200),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "familyId" UUID NOT NULL,
    "replacedById" UUID,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "revokedAt" TIMESTAMPTZ(6),
    "lastUsedAt" TIMESTAMPTZ(6),
    "userAgent" VARCHAR(500),
    "ipAddress" VARCHAR(45),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL,
    "actorUserId" UUID,
    "action" VARCHAR(100) NOT NULL,
    "resourceType" VARCHAR(100) NOT NULL,
    "resourceId" VARCHAR(100),
    "metadata" JSONB,
    "ipAddress" VARCHAR(45),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UsageRecord" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "inputTokens" BIGINT NOT NULL DEFAULT 0,
    "outputTokens" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "UsageRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "Review_userId_createdAt_idx" ON "Review"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Review_userId_contentHash_createdAt_idx" ON "Review"("userId", "contentHash", "createdAt");

-- CreateIndex
CREATE INDEX "Review_expiresAt_idx" ON "Review"("expiresAt");

-- CreateIndex
CREATE INDEX "Finding_reviewId_severity_idx" ON "Finding"("reviewId", "severity");

-- CreateIndex
CREATE INDEX "ReviewStatusHistory_reviewId_createdAt_idx" ON "ReviewStatusHistory"("reviewId", "createdAt");

-- CreateIndex
CREATE INDEX "ProviderActivity_reviewId_idx" ON "ProviderActivity"("reviewId");

-- CreateIndex
CREATE INDEX "ProviderActivity_provider_createdAt_idx" ON "ProviderActivity"("provider", "createdAt");

-- CreateIndex
CREATE INDEX "ProviderActivity_createdAt_idx" ON "ProviderActivity"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RefreshToken_familyId_idx" ON "RefreshToken"("familyId");

-- CreateIndex
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken"("expiresAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorUserId_createdAt_idx" ON "AuditLog"("actorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "UsageRecord_userId_date_key" ON "UsageRecord"("userId", "date");

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewSource" ADD CONSTRAINT "ReviewSource_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Finding" ADD CONSTRAINT "Finding_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewStatusHistory" ADD CONSTRAINT "ReviewStatusHistory_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderActivity" ADD CONSTRAINT "ProviderActivity_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_replacedById_fkey" FOREIGN KEY ("replacedById") REFERENCES "RefreshToken"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageRecord" ADD CONSTRAINT "UsageRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- ============================================
-- CUSTOM INDEXES
-- ============================================

-- Case-insensitive email uniqueness
CREATE UNIQUE INDEX "User_email_lower_key"
ON "User" (LOWER("email"));

-- Find active reviews efficiently
CREATE INDEX "Review_active_status_createdAt_idx"
ON "Review" ("status", "createdAt")
WHERE "status" IN ('PENDING', 'PROCESSING');

-- Refresh token replacement lookup
CREATE INDEX "RefreshToken_replacedById_idx"
ON "RefreshToken" ("replacedById");


-- ============================================
-- USER CONSTRAINTS
-- ============================================

ALTER TABLE "User"
ADD CONSTRAINT "User_failedLoginCount_nonnegative"
CHECK ("failedLoginCount" >= 0);

ALTER TABLE "User"
ADD CONSTRAINT "User_privacyConsent_consistency"
CHECK (
    ("privacyAcceptedAt" IS NULL AND "privacyPolicyVersion" IS NULL)
    OR
    ("privacyAcceptedAt" IS NOT NULL AND "privacyPolicyVersion" IS NOT NULL)
);

ALTER TABLE "User"
ADD CONSTRAINT "User_emailVerification_consistency"
CHECK (
    ("emailVerificationTokenHash" IS NULL
     AND "emailVerificationExpiresAt" IS NULL)
    OR
    ("emailVerificationTokenHash" IS NOT NULL
     AND "emailVerificationExpiresAt" IS NOT NULL)
);


-- ============================================
-- REVIEW CONSTRAINTS
-- ============================================

ALTER TABLE "Review"
ADD CONSTRAINT "Review_lineCount_positive"
CHECK ("lineCount" >= 1);

ALTER TABLE "Review"
ADD CONSTRAINT "Review_attemptCount_nonnegative"
CHECK ("attemptCount" >= 0);

ALTER TABLE "Review"
ADD CONSTRAINT "Review_fileName_consistency"
CHECK (
    (
        "inputType" = 'FILE_UPLOAD'
        AND "fileName" IS NOT NULL
        AND LENGTH(BTRIM("fileName")) > 0
    )
    OR
    (
        "inputType" = 'PASTE'
        AND "fileName" IS NULL
    )
);

ALTER TABLE "Review"
ADD CONSTRAINT "Review_lifecycle_consistency"
CHECK (
    (
        "status" = 'PENDING'
        AND "finishedAt" IS NULL
        AND "failureReason" IS NULL
    )
    OR
    (
        "status" = 'PROCESSING'
        AND "finishedAt" IS NULL
        AND "failureReason" IS NULL
    )
    OR
    (
        "status" = 'COMPLETED'
        AND "summary" IS NOT NULL
        AND "finishedAt" IS NOT NULL
        AND "failureReason" IS NULL
    )
    OR
    (
        "status" = 'FAILED'
        AND "failureReason" IS NOT NULL
        AND "finishedAt" IS NOT NULL
    )
    OR
    (
        "status" = 'CANCELLED'
        AND "finishedAt" IS NOT NULL
        AND "failureReason" IS NULL
    )
);


-- ============================================
-- FINDING CONSTRAINTS
-- ============================================

ALTER TABLE "Finding"
ADD CONSTRAINT "Finding_line_numbers_consistency"
CHECK (
    (
        "lineStart" IS NULL
        AND "lineEnd" IS NULL
    )
    OR
    (
        "lineStart" IS NOT NULL
        AND "lineEnd" IS NOT NULL
        AND "lineStart" >= 1
        AND "lineEnd" >= "lineStart"
    )
);


-- ============================================
-- PROVIDER ACTIVITY CONSTRAINTS
-- ============================================

ALTER TABLE "ProviderActivity"
ADD CONSTRAINT "ProviderActivity_attemptNumber_positive"
CHECK ("attemptNumber" >= 1);

ALTER TABLE "ProviderActivity"
ADD CONSTRAINT "ProviderActivity_inputTokens_nonnegative"
CHECK ("inputTokens" IS NULL OR "inputTokens" >= 0);

ALTER TABLE "ProviderActivity"
ADD CONSTRAINT "ProviderActivity_outputTokens_nonnegative"
CHECK ("outputTokens" IS NULL OR "outputTokens" >= 0);

ALTER TABLE "ProviderActivity"
ADD CONSTRAINT "ProviderActivity_latency_nonnegative"
CHECK ("latencyMs" IS NULL OR "latencyMs" >= 0);


-- ============================================
-- USAGE RECORD CONSTRAINTS
-- ============================================

ALTER TABLE "UsageRecord"
ADD CONSTRAINT "UsageRecord_reviewCount_nonnegative"
CHECK ("reviewCount" >= 0);

ALTER TABLE "UsageRecord"
ADD CONSTRAINT "UsageRecord_inputTokens_nonnegative"
CHECK ("inputTokens" >= 0);

ALTER TABLE "UsageRecord"
ADD CONSTRAINT "UsageRecord_outputTokens_nonnegative"
CHECK ("outputTokens" >= 0);
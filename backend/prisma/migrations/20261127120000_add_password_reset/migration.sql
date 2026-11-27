ALTER TABLE "User"
ADD COLUMN "passwordResetTokenHash" VARCHAR(255),
ADD COLUMN "passwordResetExpiresAt" TIMESTAMPTZ(6);

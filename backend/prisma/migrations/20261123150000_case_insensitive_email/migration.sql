CREATE UNIQUE INDEX IF NOT EXISTS "User_email_lower_key"
ON "User" (LOWER("email"));
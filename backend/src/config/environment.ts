import 'dotenv/config';
import { z } from 'zod';

const emptyStringToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalNonEmptyString = z.preprocess(emptyStringToUndefined, z.string().optional());

const trustProxySchema = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      const trimmed = value.trim().toLowerCase();
      if (trimmed === 'true') return true;
      if (trimmed === 'false') return false;
    }
    return value;
  },
  z.union([z.boolean(), z.coerce.number().int().nonnegative()]).default(1),
);

const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  EMAIL_USER: z.string().email(),
  EMAIL_APP_PASSWORD: z.string().min(1),
  EMAIL_FROM: z.string().email(),
  FRONTEND_URL: z.string().url(),
  REDIS_HOST: z.string().default('127.0.0.1'),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  AI_PROVIDER: z.enum(['mock', 'openai', 'gemini']).default('gemini'),
  OPENAI_API_KEY: optionalNonEmptyString,
  OPENAI_MODEL: z.preprocess(emptyStringToUndefined, z.string().default('gpt-5.5')),
  GEMINI_API_KEY: optionalNonEmptyString,
  GEMINI_MODEL: z.preprocess(emptyStringToUndefined, z.string().default('gemini-3.8-flash')),
  AI_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  // Maximum non-cached reviews one user may create per rolling 24 hours.
  // 0 disables the limit.
  DAILY_REVIEW_LIMIT: z.coerce.number().int().min(0).default(20),
  RAG_ENABLED: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim().toLowerCase() === 'true' : value),
    z.boolean().default(false),
  ),
  EMBEDDING_MODEL: z.preprocess(emptyStringToUndefined, z.string().default('gemini-embedding-001')),
  EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(768),
  RAG_TOP_K: z.coerce.number().int().min(1).max(10).default(4),
  RAG_MIN_SCORE: z.coerce.number().min(-1).max(1).default(0.5),
  TRUST_PROXY: trustProxySchema,
});

export type Environment = z.infer<typeof environmentSchema>;
const result = environmentSchema.safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment configuration:');
  console.error(result.error.flatten().fieldErrors);
  throw new Error('Environment validation failed');
}

export const env = result.data;

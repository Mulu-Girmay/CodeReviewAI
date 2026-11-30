"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
require("dotenv/config");
const zod_1 = require("zod");
const environmentSchema = zod_1.z.object({
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    NODE_ENV: zod_1.z.enum(['development', 'production', 'test']).default('development'),
    DATABASE_URL: zod_1.z.string().url(),
    JWT_ACCESS_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: zod_1.z.string().default('15m'),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    EMAIL_USER: zod_1.z.string().email(),
    EMAIL_APP_PASSWORD: zod_1.z.string().min(1),
    EMAIL_FROM: zod_1.z.string().email(),
    FRONTEND_URL: zod_1.z.string().url(),
    REDIS_HOST: zod_1.z.string().default('127.0.0.1'),
    REDIS_PORT: zod_1.z.coerce.number().int().positive().default(6379),
    AI_PROVIDER: zod_1.z.enum(['mock', 'openai', 'gemini']).default('gemini'),
    OPENAI_API_KEY: zod_1.z.string().optional(),
    OPENAI_MODEL: zod_1.z.string().default('gpt-5.5'),
    GEMINI_API_KEY: zod_1.z.string().optional(),
    GEMINI_MODEL: zod_1.z.string().default('gemini-3.8-flash'),
});
const result = environmentSchema.safeParse(process.env);
if (!result.success) {
    console.error('Invalid environment configuration:');
    console.error(result.error.flatten().fieldErrors);
    throw new Error('Environment validation failed');
}
exports.env = result.data;
//# sourceMappingURL=environment.js.map
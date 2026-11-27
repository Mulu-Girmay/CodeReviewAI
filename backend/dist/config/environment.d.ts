import 'dotenv/config';
import { z } from 'zod';
declare const environmentSchema: z.ZodObject<{
    PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    NODE_ENV: z.ZodDefault<z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
    }>>;
    DATABASE_URL: z.ZodString;
    JWT_ACCESS_SECRET: z.ZodString;
    JWT_REFRESH_SECRET: z.ZodString;
    JWT_ACCESS_EXPIRES_IN: z.ZodDefault<z.ZodString>;
    JWT_REFRESH_EXPIRES_IN: z.ZodDefault<z.ZodString>;
    EMAIL_USER: z.ZodString;
    EMAIL_APP_PASSWORD: z.ZodString;
    EMAIL_FROM: z.ZodString;
    FRONTEND_URL: z.ZodString;
}, z.core.$strip>;
export type Environment = z.infer<typeof environmentSchema>;
export declare const env: {
    PORT: number;
    NODE_ENV: "development" | "production" | "test";
    DATABASE_URL: string;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET: string;
    JWT_ACCESS_EXPIRES_IN: string;
    JWT_REFRESH_EXPIRES_IN: string;
    EMAIL_USER: string;
    EMAIL_APP_PASSWORD: string;
    EMAIL_FROM: string;
    FRONTEND_URL: string;
};
export {};
